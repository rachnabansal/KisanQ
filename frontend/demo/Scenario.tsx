import { useState } from "react";
import { Outlook } from "../src/Forecast";
import { Assistant } from "../src/Assistant";
import { recommend, wait } from "../src/ml/predict";
import type { Role } from "../src/Ledger";
function schedule() {
  const date = new Date(Date.now() + 86400000 + 330 * 60000)
    .toISOString()
    .slice(0, 10);
  return [1, 15, 0, 7].map((remaining, i) => ({
    centre: i === 3 ? "Mysuru" : "Mandya",
    crop: "Paddy",
    capacity: 20,
    remaining,
    slot_id: String(i),
    starts_at: date + "T" + ["09", "14", "16", "11"][i] + ":00:00+05:30",
  }));
}
export function Scenario({ role }: { role: Role }) {
  const [ahead, set] = useState(6);
  const [counters, staff] = useState(1);
  const [lang, select] = useState(0);
  const slots = schedule();
  const options = slots.slice(0, 3);
  const { best, rank } = recommend(options);
  const minutes = 5 * Math.floor((ahead + counters) / counters);
  if (role === "admin") return <Outlook slots={slots} t={(en) => en} />;
  return (
    <>
      <section className="card detail">
        <small>AI simulation · Mandya · Paddy</small>
        <h2>Queue forecast</h2>
        <p aria-live="polite">
          {ahead} ahead · {counters} active{" "}
          {counters === 1 ? "counter" : "counters"} ·{" "}
          <strong>{wait({ ahead, counters, minutes })} min predicted</strong> ·{" "}
          {minutes} min standard estimate
        </p>
        {role === "operator" && (
          <div className="pair">
            <label>
              People ahead{" "}
              <input
                aria-label="People ahead"
                type="range"
                min={0}
                max={30}
                value={ahead}
                onChange={(e) => set(+e.target.value)}
              />
            </label>
            <label>
              Active counters{" "}
              <input
                aria-label="Active counters"
                type="range"
                min={1}
                max={5}
                value={counters}
                onChange={(e) => staff(+e.target.value)}
              />
            </label>
          </div>
        )}
        {role === "farmer" && (
          <>
            <h3>Tomorrow · Estimated arrivals</h3>
            <div className="grid3">
              {options.map((s) => (
                <article key={s.slot_id}>
                  <b>{s.starts_at.slice(11, 16)} IST</b>
                  <p>{s.remaining}/20 available</p>
                  {!s.remaining
                    ? "Full"
                    : Math.round(rank(s) * 100) + "% forecast"}
                  {best === s && (
                    <p>
                      <strong>Recommended</strong>
                    </p>
                  )}
                </article>
              ))}
            </div>
            <label>
              Assistant language{" "}
              <select value={lang} onChange={(e) => select(+e.target.value)}>
                <option value={0}>English</option>
                <option value={1}>हिन्दी</option>
                <option value={2}>ಕನ್ನಡ</option>
              </select>
            </label>
          </>
        )}
      </section>
      {role === "farmer" && (
        <Assistant key={lang} t={(en, hi, kn) => [en, hi, kn][lang]} />
      )}
    </>
  );
}
