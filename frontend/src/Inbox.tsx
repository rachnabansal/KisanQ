import { useState, useEffect, useRef, useCallback } from "react";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import "./inbox.css";

export type Alert = {
  id: string;
  event: string;
  message: string;
  read_at: string | null;
  sent_at: string;
  centre: string;
  token: string;
  counter: string;
  starts_at: string;
};
type Snapshot = { enabled: boolean; items: Alert[]; unread: number };
type Props = {
  t: (en: string, hi: string, kn: string) => string;
  rpc: (
    name: string,
    args: Record<string, unknown>,
  ) => PromiseLike<{ data?: unknown; error?: unknown }>;
  subscribe?: (refresh: () => void) => () => void;
  demo?: boolean;
};

export function Inbox({ t, rpc, subscribe, demo = false }: Props) {
  const [data, show] = useState<Snapshot>();
  const [open, expand] = useState(false);
  const [only, filter] = useState(false);
  const [busy, lock] = useState(false);
  const [error, fail] = useState(false);
  const request = useRef(0);
  const ref = useRef(rpc);
  ref.current = rpc;
  const load = useCallback(async () => {
    const id = ++request.current;
    try {
      const result = await ref.current("inbox_snapshot", {});
      if (id !== request.current) return;
      const snapshot = result.data as Snapshot;
      if (result.error || !Array.isArray(snapshot?.items)) throw Error();
      show(snapshot);
      fail(false);
    } catch {
      if (request.current === id) fail(true);
    }
  }, []);
  useEffect(() => {
    void load();
    const stop = subscribe?.(load);
    const timer = setInterval(load, 30000);
    window.addEventListener("focus", load);
    return () => {
      request.current++;
      stop?.();
      clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [load, subscribe]);
  async function action(name: string, args: Record<string, unknown>) {
    if (busy) return;
    lock(true);
    try {
      const result = await rpc(name, args);
      if (result.error) throw Error();
      await load();
    } catch {
      fail(true);
    } finally {
      lock(false);
    }
  }
  const names: Record<string, string> = {
    booked: t("Booking confirmed", "बुकिंग पक्की", "ಬುಕಿಂಗ್ ದೃಢಪಟ್ಟಿದೆ"),
    reminder: t("Visit reminder", "यात्रा अनुस्मारक", "ಭೇಟಿ ಜ್ಞಾಪನೆ"),
    cancelled: t("Booking cancelled", "बुकिंग रद्द", "ಬುಕಿಂಗ್ ರದ್ದು"),
    waiting: t("In the queue", "कतार में", "ಸರದಿಯಲ್ಲಿ"),
    called: t("Your turn", "आपकी बारी", "ನಿಮ್ಮ ಸರದಿ"),
    missed: t("Turn missed", "बारी छूटी", "ಸರದಿ ತಪ್ಪಿದೆ"),
    processing: t("Service started", "सेवा शुरू", "ಸೇವೆ ಆರಂಭ"),
    completed: t("Visit completed", "यात्रा पूरी", "ಭೇಟಿ ಪೂರ್ಣ"),
    approved: t("Procurement approved", "खरीद स्वीकृत", "ಖರೀದಿ ಅನುಮೋದಿಸಲಾಗಿದೆ"),
    rejected: t("Procurement declined", "खरीद अस्वीकृत", "ಖರೀದಿ ತಿರಸ್ಕೃತ"),
    payment_processing: t("Payment processing", "भुगतान जारी", "ಪಾವತಿ ಪ್ರಗತಿಯಲ್ಲಿದೆ"),
    payment_failed: t("Payment failed", "भुगतान विफल", "ಪಾವತಿ ವಿಫಲ"),
    payment_paid: t("Payment recorded", "भुगतान दर्ज", "ಪಾವತಿ ದಾಖಲಾಗಿದೆ"),
  };
  const stamp = (s: string) =>
    new Date(s).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }) + " IST";
  const items = data?.items.filter((v) => !only || !v.read_at) ?? [];
  return (
    <section className="alerts">
      <button
        className="bell"
        aria-expanded={open}
        onClick={() => {
          expand(!open);
          if (!open) void load();
        }}
      >
        <Bell size={19} />
        {t("Notifications", "सूचनाएँ", "ಅಧಿಸೂಚನೆಗಳು")}{" "}
        <span aria-live="polite">{data?.unread ?? "–"}</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="card inbox">
          <div className="tools">
            <h3>{t("Your updates", "आपकी सूचनाएँ", "ನಿಮ್ಮ ಮಾಹಿತಿ")}</h3>
            <button onClick={load} aria-label="Refresh notifications">
              <RefreshCw size={17} />
            </button>
          </div>
          {error && (
            <p role="alert">
              {t("Could not sync. Please refresh.", "रीफ़्रेश करें।", "ನವೀಕರಿಸಿ.")}
            </p>
          )}
          {data && (
            <>
              <div className="preference">
                <Smartphone size={22} />
                <div>
                  <b>{t("SMS alerts", "SMS सूचनाएँ", "SMS ಸೂಚನೆಗಳು")}</b>
                  <p>
                    {demo
                      ? t(
                          "Simulation only. No texts sent.",
                          "केवल डेमो।",
                          "ಡೆಮೊ ಮಾತ್ರ.",
                        )
                      : t(
                          "Opt in for booking, queue and payment texts to your verified number when SMS service is active.",
                          "सेवा सक्रिय होने पर अपने नंबर पर SMS पाएँ।",
                          "ಸೇವೆ ಸಕ್ರಿಯವಾದಾಗ ನಿಮ್ಮ ಸಂಖ್ಯೆಗೆ SMS ಪಡೆಯಿರಿ.",
                        )}
                  </p>
                </div>
                <button
                  role="switch"
                  aria-label="SMS alerts"
                  aria-checked={data.enabled}
                  disabled={busy}
                  onClick={() =>
                    action("sms_preference", { p_enabled: !data.enabled })
                  }
                >
                  {data.enabled ? t("On", "चालू", "ಆನ್") : t("Off", "बंद", "ಆಫ್")}
                </button>
              </div>
              <div className="tools">
                <button aria-pressed={only} onClick={() => filter(!only)}>
                  {only
                    ? t("Show all", "सभी देखें", "ಎಲ್ಲವನ್ನೂ ನೋಡಿ")
                    : t("Unread only", "केवल अपठित", "ಓದದವು")}
                </button>
                <button
                  disabled={busy || !data.unread}
                  onClick={() => action("read_alerts", { p_id: null })}
                >
                  <CheckCheck size={16} />
                  {t("Mark all as read", "सभी पढ़े गए", "ಎಲ್ಲವನ್ನೂ ಓದಲಾಗಿದೆ")}
                </button>
              </div>
              <div className="messages">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className={item.read_at ? "" : "unread"}
                  >
                    <div className="tools">
                      <b>{names[item.event] || item.event}</b>
                      <time>{stamp(item.sent_at)}</time>
                    </div>
                    <p>
                      {item.event === "called"
                        ? t("Go to counter ", "काउंटर पर जाएँ ", "ಕೌಂಟರ್‌ಗೆ ಹೋಗಿ ") +
                          item.counter
                        : item.message}
                    </p>
                    <div className="tools">
                      <span>
                        KQ-{item.token?.padStart(4, "0")} · {item.centre}
                      </span>
                      {!item.read_at && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            action("read_alerts", { p_id: item.id })
                          }
                        >
                          {t("Mark read", "पढ़ लिया", "ಓದಿದೆ")}
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              {!items.length && (
                <p>{t("No updates here.", "कोई सूचना नहीं।", "ಮಾಹಿತಿ ಇಲ್ಲ.")}</p>
              )}
              {data.items.length === 100 && (
                <p>
                  {t(
                    "Showing the latest 100 updates.",
                    "नवीनतम 100 सूचनाएँ",
                    "ಇತ್ತೀಚಿನ 100 ಸೂಚನೆಗಳು",
                  )}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
