import json
import httpx
import pytest
from app.notifications import batch, EVENTS


def test_off_and_incomplete_config():
    assert batch(None, {}) == 0
    with pytest.raises(ValueError):
        batch(None, {"SEND_SMS":"true", "SUPABASE_URL":"https://fixture.supabase.co",
                     "SUPABASE_SERVICE_ROLE_KEY":"fake","SMS_PROVIDER":"msg91"})


@pytest.mark.parametrize("provider", ["twilio", "msg91"])
def test_provider_isolation_and_submission(provider):
    env = {"SEND_SMS":"true", "SMS_PROVIDER":provider,"RUN_VISIT_REMINDERS":"true",
           "SUPABASE_URL":"https://fixture.supabase.co","SUPABASE_SERVICE_ROLE_KEY":"worker-test",
           "TWILIO_ACCOUNT_SID":"demo","TWILIO_AUTH_TOKEN":"fake","TWILIO_FROM":"demo",
           "MSG91_AUTH_KEY":"fixture", **{"MSG91_"+e.upper():e for e in EVENTS}}
    calls = []

    def handler(req):
        name = req.url.path.split("/")[-1]
        calls.append(name)
        if name == "claim_sms" and calls.count(name) == 1:
            return httpx.Response(200,json={"id":"example","token":"35","counter":"1",
                "event":"called","message":"Counter 1","phone":"91"+"9"*10})
        if req.url.host != "fixture.supabase.co":
            assert "apikey" not in req.headers and "worker-test" not in str(req.headers)
            assert b"KQ-0035" in req.content
            return httpx.Response(200,json={"type":"success","message":"demo-ref","sid":"demo-ref"})
        if name=="finish_sms":
            assert json.loads(req.content)["p_provider_id"]=="demo-ref"
        return httpx.Response(204)

    with httpx.Client(transport=httpx.MockTransport(handler)) as client:
        assert batch(client,env)==1
    assert calls[0]=="visit_reminders" and calls.count("finish_sms")==1
