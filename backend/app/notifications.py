"""One bounded batch. No external requests unless explicitly enabled."""
import os
import re
from datetime import datetime, timedelta, timezone

import httpx
from dotenv import load_dotenv

EVENTS = ("booked", "reminder", "cancelled", "waiting", "called", "missed",
          "approved", "rejected", "payment_processing", "payment_failed", "payment_paid")


def submit(client, env, item):
    phone = item["phone"].lstrip("+")
    if not re.fullmatch(r"91[6-9][0-9]{9}", phone):
        return None
    token = "KQ-" + str(item["token"]).zfill(4)
    if env["SMS_PROVIDER"] == "msg91":
        recipient = {"mobiles": phone, "VAR1": token}
        if item["event"] == "called":
            recipient["VAR2"] = item["counter"]
        if item["event"] in ("booked", "reminder"):
            stamp = datetime.fromisoformat(item["starts_at"])
            recipient["VAR2"] = stamp.astimezone(timezone(timedelta(hours=5, minutes=30))).strftime("%d %b %H:%M IST")
        response = client.post("https://control.msg91.com/api/v5/flow",
            headers={"authkey": env["MSG91_AUTH_KEY"]},
            json={"template_id": env["MSG91_" + item["event"].upper()], "recipients": [recipient]})
        response.raise_for_status()
        result = response.json()
        return result.get("message") if result.get("type") == "success" else None
    if env["SMS_PROVIDER"] != "twilio":
        raise ValueError("Unknown provider")
    sid = env["TWILIO_ACCOUNT_SID"]
    response = client.post(f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json",
        auth=(sid, env["TWILIO_AUTH_TOKEN"]),
        data={"To": "+" + phone, "From": env["TWILIO_FROM"],
              "Body": f"KisanQ {token}: {item['message']}"})
    response.raise_for_status()
    return response.json().get("sid")


def batch(client, env):
    provider = env.get("SMS_PROVIDER", "off")
    reminders = env.get("RUN_VISIT_REMINDERS") == "true"
    sending = env.get("SEND_SMS") == "true"
    if not sending and not reminders:
        return 0
    url = env["SUPABASE_URL"].rstrip("/")
    key = env["SUPABASE_SERVICE_ROLE_KEY"]
    if not re.fullmatch(r"https://[a-z0-9]+\.supabase\.co", url) or not key:
        raise ValueError("Missing Supabase worker configuration")
    if sending:
        required = {"msg91": ["MSG91_AUTH_KEY", *["MSG91_" + e.upper() for e in EVENTS]],
                    "twilio": ["TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_FROM"]}
        if provider not in required or not all(env.get(k) for k in required[provider]):
            raise ValueError("Incomplete SMS setup")

    def rpc(name, **params):
        headers = {"apikey": key}
        if not key.startswith("sb_secret_"):
            headers["Authorization"] = "Bearer " + key
        response = client.post(url + "/rest/v1/rpc/" + name, headers=headers, json=params)
        response.raise_for_status()
        return response.json() if response.content else None

    if reminders:
        rpc("visit_reminders")
    sent = 0
    if sending:
        for _ in range(25):
            item = rpc("claim_sms")
            if not item:
                break
            # On ambiguous network errors leave the claim for manual reconciliation.
            try:
                reference = submit(client, env, item)
            except httpx.HTTPStatusError as exc:
                if exc.response.status_code >= 500:
                    raise
                reference = None
            rpc("finish_sms", p_id=item["id"], p_provider_id=reference)
            if not reference:
                raise RuntimeError("Rejected submission")
            sent += 1
    return sent


if __name__ == "__main__":
    load_dotenv()
    try:
        with httpx.Client(timeout=10) as client:
            print("Provider submissions:", batch(client, os.environ))
    except (httpx.HTTPError, ValueError, KeyError, RuntimeError):
        raise SystemExit("Batch stopped. Check configuration and reconcile claimed messages before retrying.") from None
