import { useState } from "react";
import { Outlook } from "../src/Outlook";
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
  const [ticket, book] = useState("");
  const [called, call] = useState(false);
  const slots = schedule();
  const visit = slots.find((s) => s.slot_id === ticket);
  if (visit) visit.remaining--;
  const options = slots.slice(0, 3);
  const { best, rank } = recommend(options);
  const minutes = 5 * Math.floor((ahead + counters) / counters);
  const predicted = wait({ ahead, counters, minutes })!;
  const baseline = wait({ ahead, counters: 1, minutes: 5 * (ahead + 1) })!;
  if (role === "admin") return <Outlook slots={slots} t={(en) => en} />;
  return (
    <>
      <section className="card detail">
        <small>Mandya · Paddy · Queue simulation</small>
        <h2>
          {role === "operator" ? "Plan counter staffing" : "Plan your visit"}
        </h2>
        <div className="callout">
          <div>
            <small>Predicted wait</small>
            <b>{called ? "Called" : predicted + " min"}</b>
          </div>
          <div>
            <small>People ahead</small>
            <b>{ahead}</b>
          </div>
          <div>
            <small>Active counters</small>
            <b>{counters}</b>
          </div>
        </div>
        <p aria-live="polite" className="sr-only">
          {ahead} ahead · {counters} active{" "}
          {counters === 1 ? "counter" : "counters"} ·{" "}
          <strong>{wait({ ahead, counters, minutes })} min predicted</strong> ·{" "}
          {minutes} min standard estimate
        </p>
        <p className="explain">
          {called
            ? "Demo token KQ-0027 has been called to counter 1."
            : counters > 1
              ? Math.max(0, baseline - predicted) +
                " min shorter than the one-counter forecast. Simulated estimate only."
              : "Try two counters in Operator to compare waiting times."}
        </p>
        {visit && (
          <div className="ticket" role="status">
            <strong>
              KQ-0027 · {visit.starts_at.slice(11, 16)} IST tomorrow
            </strong>
            <p>
              {called
                ? "Proceed to counter 1"
                : "Previewing the queue after check-in"}
            </p>
            {role === "farmer" && !called && (
              <button className="outline" onClick={() => book("")}>
                Cancel sample visit
              </button>
            )}
            {role === "operator" && !called && (
              <button
                className="btn"
                onClick={() => (ahead ? set(ahead - 1) : call(true))}
              >
                {ahead ? "Serve next person" : "Call KQ-0027"}
              </button>
            )}
          </div>
        )}
        {role === "operator" && !called && (
          <div className="staffing">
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
                <article
                  className={best === s && !visit ? "suggestion" : ""}
                  key={s.slot_id}
                >
                  <b>{s.starts_at.slice(11, 16)} IST</b>
                  <p>{s.remaining}/20 available</p>
                  {!s.remaining
                    ? "Full"
                    : Math.round(rank(s) * 100) + "% forecast"}
                  {best === s && !visit && (
                    <p>
                      <strong>Recommended</strong>
                    </p>
                  )}
                  {!visit && s.remaining > 0 && (
                    <button
                      className={best === s ? "btn" : "outline"}
                      onClick={() => {
                        book(s.slot_id);
                        call(false);
                      }}
                    >
                      Book {s.starts_at.slice(11, 16)}
                    </button>
                  )}
                </article>
              ))}
            </div>
            <label className="languageChoice">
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
