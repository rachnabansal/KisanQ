import { useState } from "react";
import { load, type WindowData } from "./ml/predict";
export function Outlook({
  t,
  slots,
  error = false,
  refresh,
}: {
  t: (a: string, b: string, c: string) => string;
  slots?: WindowData[];
  error?: boolean;
  refresh?: () => void;
}) {
  const now = Date.now();
  const [chosen, choose] = useState("");
  const key = (s: WindowData) => s.centre_id ?? s.centre;
  const labels = new Map(slots?.map((s) => [key(s), s.centre]));
  const centres = Array.from(labels.keys());
  const filter = centres.includes(chosen) ? chosen : "";
  const rows = slots
    ?.filter((s) => !filter || key(s) === filter)
    ?.map((s) => ({ s, p: load(s, now) }))
    .sort((a, b) => (b.p ?? -1) - (a.p ?? -1));
  const high = rows?.filter((r) => r.p !== null && r.p >= 0.8).length;
  const capacity = rows?.reduce((v, { s }) => v + s.capacity, 0) ?? 0;
  const booked =
    capacity - (rows?.reduce((v, { s }) => v + s.remaining, 0) ?? 0);
  const coverage = rows?.filter((r) => r.p !== null).length ?? 0;
  return (
    <section className="card detail outlook" aria-live="polite">
      <small>
        {t(
          "Arrival forecast · Synthetic model",
          "आगमन अनुमान · कृत्रिम मॉडल",
          "ಆಗಮನ ಅಂದಾಜು · ಕೃತಕ ಮಾದರಿ",
        )}
      </small>
      <h2>{t("Centre outlook", "केंद्र का पूर्वानुमान", "ಕೇಂದ್ರದ ಮುನ್ನೋಟ")}</h2>
      <div className="filterBar">
        {centres.length > 0 && (
          <label>
            {t("Forecast centre", "पूर्वानुमान केंद्र", "ಮುನ್ನೋಟ ಕೇಂದ್ರ")}{" "}
            <select value={filter} onChange={(e) => choose(e.target.value)}>
              <option value="">
                {t("All locations", "सभी स्थान", "ಎಲ್ಲ ಸ್ಥಳಗಳು")}
              </option>
              {centres.map((c) => (
                <option key={c} value={c}>
                  {labels.get(c)}
                </option>
              ))}
            </select>
          </label>
        )}
        {refresh && (
          <button className="outline" onClick={refresh} disabled={!slots}>
            {t("Refresh forecast", "अनुमान ताज़ा करें", "ಮುನ್ನೋಟ ನವೀಕರಿಸಿ")}
          </button>
        )}
      </div>
      {error ? (
        t("Schedule unavailable", "समय उपलब्ध नहीं", "ವೇಳಾಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ")
      ) : !rows ? (
        "…"
      ) : !rows.length ? (
        t("No upcoming slots", "कोई स्लॉट नहीं", "ಸ್ಲಾಟ್ ಇಲ್ಲ")
      ) : (
        <>
          <div className="kpis">
            <div>
              {t("Places booked", "बुक स्थान", "ಕಾಯ್ದಿರಿಸಿದ ಸ್ಥಳಗಳು")}
              <b>
                {booked} / {capacity}
              </b>
            </div>
            <div>
              {t("Booking rate", "बुकिंग दर", "ಬುಕಿಂಗ್ ದರ")}
              <b>{Math.round((100 * booked) / capacity)}%</b>
            </div>
            <div>
              {t("Slots modelled", "अनुमानित स्लॉट", "ಅಂದಾಜಿಸಿದ ಸ್ಲಾಟ್‌ಗಳು")}
              <b>
                {coverage} / {rows.length}
              </b>
            </div>
            <div>
              {t("High load", "अधिक भीड़", "ಹೆಚ್ಚಿನ ದಟ್ಟಣೆ")}
              <b>{high}</b>
            </div>
          </div>
          {!filter && centres.length > 1 && (
            <div className="centreBars">
              {centres.map((c) => {
                const members = rows.filter((r) => key(r.s) === c);
                const max = members.reduce((v, r) => v + r.s.capacity, 0);
                const rate = Math.round(
                  100 *
                    (1 - members.reduce((v, r) => v + r.s.remaining, 0) / max),
                );
                return (
                  <div key={c}>
                    <b>{labels.get(c)}</b>
                    <span>
                      <i style={{ width: rate + "%" }} />
                    </span>
                    <strong>
                      {rate}% {t("booked", "बुक", "ಬುಕ್")}
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
          <p>
            {t(
              "Slots forecast at 80% or more",
              "80% या अधिक अनुमान वाले स्लॉट",
              "80% ಅಥವಾ ಹೆಚ್ಚು ಅಂದಾಜಿನ ಸ್ಲಾಟ್‌ಗಳು",
            )}{" "}
            · <b>{high}</b>.{" "}
            {!!high &&
              t(
                "Review counter staffing for these times.",
                "इन समयों पर काउंटर स्टाफ जाँचें।",
                "ಈ ಸಮಯದಲ್ಲಿ ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲಿಸಿ.",
              )}
          </p>
          <div className="loadGrid">
            {rows.map(({ s, p }) => (
              <article
                className={p !== null && p >= 0.8 ? "busySlot" : ""}
                key={s.slot_id}
              >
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
          </div>
        </>
      )}
    </section>
  );
}
