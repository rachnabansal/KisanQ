import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { load, type WindowData } from "./ml/predict";
export function Forecast({
  t,
}: {
  t: (a: string, b: string, c: string) => string;
}) {
  const [slots, set] = useState<WindowData[]>();
  const [error, fail] = useState(false);
  useEffect(() => {
    let active = true;
    supabase!.rpc("slot_options").then(({ data, error }) => {
      if (active) {
        fail(!!error);
        set(data || []);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  return <Outlook t={t} slots={slots} error={error} />;
}
export function Outlook({
  t,
  slots,
  error = false,
}: {
  t: (a: string, b: string, c: string) => string;
  slots?: WindowData[];
  error?: boolean;
}) {
  const now = Date.now();
  const rows = slots
    ?.map((s) => ({ s, p: load(s, now) }))
    .sort((a, b) => (b.p ?? -1) - (a.p ?? -1));
  const high = rows?.filter((r) => r.p !== null && r.p >= 0.8).length;
  return (
    <section className="card detail" aria-live="polite">
      <small>
        {t(
          "Arrival forecast · Synthetic model",
          "आगमन अनुमान · कृत्रिम मॉडल",
          "ಆಗಮನ ಅಂದಾಜು · ಕೃತಕ ಮಾದರಿ",
        )}
      </small>
      <h2>{t("Centre outlook", "केंद्र का पूर्वानुमान", "ಕೇಂದ್ರದ ಮುನ್ನೋಟ")}</h2>
      {error ? (
        t("Schedule unavailable", "समय उपलब्ध नहीं", "ವೇಳಾಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ")
      ) : !rows ? (
        "…"
      ) : !rows.length ? (
        t("No upcoming slots", "कोई स्लॉट नहीं", "ಸ್ಲಾಟ್ ಇಲ್ಲ")
      ) : (
        <>
          <p>
            {t(
              "Slots forecast at 80% or more",
              "80% या अधिक अनुमान वाले स्लॉट",
              "80% ಅಥವಾ ಹೆಚ್ಚು ಅಂದಾಜಿನ ಸ್ಲಾಟ್‌ಗಳು",
            )}{" "}
            <b>{high}</b>.{" "}
            {!!high &&
              t(
                "Review counter staffing for these times.",
                "इन समयों पर काउंटर स्टाफ जाँचें।",
                "ಈ ಸಮಯದಲ್ಲಿ ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲಿಸಿ.",
              )}
          </p>
          {rows.map(({ s, p }) => (
            <article key={s.slot_id}>
              <b>
                {s.centre} · {s.crop}
              </b>
              <div className="row">
                {new Date(s.starts_at).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                  dateStyle: "medium",
                  timeStyle: "short",
                })}{" "}
                IST
                <strong>
                  {p === null
                    ? t("No forecast", "अनुमान नहीं", "ಅಂದಾಜಿಲ್ಲ")
                    : Math.round(100 * p) + "%"}
                </strong>
              </div>
              {p !== null && (
                <progress max={1} value={p} aria-label={s.centre} />
              )}
              <p>
                {t("Booked", "बुक", "ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ")} {s.capacity - s.remaining} /{" "}
                {s.capacity}
              </p>
            </article>
          ))}
        </>
      )}
    </section>
  );
}
