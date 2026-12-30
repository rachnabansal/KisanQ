import { useState, useEffect, useRef } from "react";
import {
  Printer,
  RefreshCw,
  CheckCircle2,
  ClipboardList,
  ArrowRight,
} from "lucide-react";
import "./ledger.css";

export type Role = "farmer" | "operator" | "admin";
type T = (en: string, hi: string, kn: string) => string;
export type Row = {
  id: string;
  token: string;
  centre: string;
  centre_id: string;
  crop: string;
  scheduled: string;
  declared: number;
  status: string;
  measured: number | null;
  accepted: number | null;
  grade: string | null;
  rate: number | null;
  amount: number | null;
  reason: string | null;
  decided: string | null;
  payment: string | null;
  reference: string | null;
  paid_at: string | null;
  updated: string | null;
};
type Props = {
  role: Role;
  t: T;
  rpc: (
    action: string,
    args: Record<string, unknown>,
  ) => PromiseLike<{ data?: unknown; error?: unknown }>;
};
const money = (n: number) =>
  n.toLocaleString("en-IN", { style: "currency", currency: "INR" });
const stamp = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }) + " IST";
const token = (r: Row) => "KQ-" + r.token.padStart(4, "0");
export function total(weight: string, rate: string) {
  weight = weight.replace(/^\./, "0.");
  rate = rate.replace(/^\./, "0.");
  const cents = (s: string) =>
    BigInt(s.replace(/\..*/, "") || "0") * 100n +
    BigInt(((s.split(".")[1] || "") + "00").slice(0, 2));
  if (![weight, rate].every((n) => /^\d{1,10}(\.\d{1,2})?$/.test(n))) return 0;
  return Number((cents(weight) * cents(rate) + 50n) / 100n) / 100;
}
export function Ledger({ role, t, rpc }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [selected, select] = useState("");
  const [centre, filter] = useState("");
  const [status, limit] = useState("");
  const [busy, lock] = useState(true);
  const [error, fail] = useState("");
  const [message, notify] = useState("");
  const [unavailable, block] = useState(false);
  const [stage, review] = useState("");
  const [measured, weigh] = useState("");
  const [grade, gradeAs] = useState("A");
  const [accepted, accept] = useState("");
  const [rate, price] = useState("");
  const [reason, explain] = useState("");
  const [reference, referenceAs] = useState("");
  const detail = useRef<HTMLElement>(null);
  const labels: Record<string, string> = {
    inspecting: t("Awaiting inspection", "जाँच बाकी", "ಪರಿಶೀಲನೆ ಬಾಕಿ"),
    approved: t("Approved", "स्वीकृत", "ಅನುಮೋದಿಸಲಾಗಿದೆ"),
    rejected: t("Rejected", "अस्वीकृत", "ತಿರಸ್ಕೃತ"),
    pending: t("Pending", "लंबित", "ಬಾಕಿ"),
    processing: t("Processing", "प्रक्रिया में", "ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ"),
    paid: t("Paid", "भुगतान हुआ", "ಪಾವತಿಸಲಾಗಿದೆ"),
    failed: t("Failed", "विफल", "ವಿಫಲ"),
  };
  const title = t("Procurement & payments", "खरीद और भुगतान", "ಖರೀದಿ ಮತ್ತು ಪಾವತಿ");
  const weight = t("Measured weight (kg)", "कुल वजन (kg)", "ತೂಕ (kg)");
  const quantity = t(
    "Accepted weight (kg)",
    "स्वीकृत वजन (kg)",
    "ಸ್ವೀಕೃತ ತೂಕ (kg)",
  );
  const quality = t("Quality grade", "गुणवत्ता श्रेणी", "ಗುಣಮಟ್ಟ");
  const rateLabel = t("Rate (₹/kg)", "दर (₹/kg)", "ದರ (₹/kg)");
  const why = t("Rejection reason", "अस्वीकृति का कारण", "ತಿರಸ್ಕಾರದ ಕಾರಣ");
  const refLabel = t("Transaction reference", "लेनदेन संदर्भ", "ವಹಿವಾಟು ಸಂಖ್ಯೆ");
  const all = t("All centres", "सभी केंद्र", "ಎಲ್ಲ ಕೇಂದ್ರಗಳು");
  const filtered = rows.filter(
    (r) =>
      (!centre || r.centre_id === centre) &&
      (!status || r.status === status || r.payment === status),
  );
  const row = filtered.find((r) => r.id === selected) ?? filtered[0];
  function clear() {
    review("");
    weigh("");
    accept("");
    price("");
    gradeAs("A");
    explain("");
    referenceAs("");
    notify("");
    fail("");
  }
  async function load() {
    lock(true);
    try {
      const { data, error } = await rpc("procurement_report", {});
      if (error || !Array.isArray(data)) throw Error();
      setRows(
        data.sort(
          (a: Row, b: Row) =>
            Number(b.status === "inspecting") -
            Number(a.status === "inspecting"),
        ),
      );
      block(false);
    } catch {
      block(true);
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  const sum = (paid: boolean) =>
    money(
      filtered
        .filter(
          (r) => r.status === "approved" && (r.payment === "paid") === paid,
        )
        .reduce((n, r) => n + Math.round((r.amount ?? 0) * 100), 0) / 100,
    );
  useEffect(() => {
    const list = detail.current?.parentElement?.querySelector("aside");
    const item = list?.querySelector<HTMLElement>("button[aria-pressed=true]");
    function revealSelection() {
      if (list && item && innerWidth <= 800)
        list.scrollLeft +=
          item.getBoundingClientRect().left - list.getBoundingClientRect().left;
    }
    revealSelection();
    window.addEventListener("resize", revealSelection);
    return () => window.removeEventListener("resize", revealSelection);
  }, [row?.id, rows, centre, status]);
  const deciding = stage === "approved" || stage === "rejected";
  const reject = grade === "Unfit";
  async function save() {
    if (!stage || !row || busy) return;
    lock(true);
    fail("");
    try {
      const args = deciding
        ? {
            p_id: row.id,
            p_status: stage,
            p_measured: Number(measured),
            p_grade: grade,
            p_accepted: stage === "approved" ? Number(accepted) : null,
            p_rate: stage === "approved" ? Number(rate) : null,
            p_reason: reject ? reason.trim() : null,
          }
        : {
            p_id: row.id,
            p_status: stage,
            p_reference: stage === "paid" ? reference.trim() : null,
          };
      const { error } = await rpc(
        deciding ? "decide_procurement" : "record_payment",
        args,
      );
      if (error) throw Error();
      clear();
      select(row.id);
      limit("");
      notify(token(row) + " · " + labels[stage]);
      await load();
    } catch {
      fail(
        t(
          "Update not confirmed. Check the values and refresh before retrying.",
          "जानकारी जाँचें और रीफ़्रेश करें।",
          "ಮಾಹಿತಿ ಪರಿಶೀಲಿಸಿ ನವೀಕರಿಸಿ.",
        ),
      );
      review("");
      lock(false);
    }
  }
  const input = (
    label: string,
    value: string,
    update: (s: string) => void,
    max: number,
  ) => (
    <label>
      {label}
      <input
        required
        type="number"
        inputMode="decimal"
        step=".01"
        min=".01"
        max={max}
        value={value}
        onChange={(e) => update(e.target.value)}
      />
    </label>
  );
  const amount = total(accepted, rate);
  const approve = t("Approve", "स्वीकार करें", "ಅನುಮೋದಿಸಿ");
  const rejectLabel = t("Reject", "अस्वीकार करें", "ತಿರಸ್ಕರಿಸಿ");
  const receipt = t("Procurement receipt", "खरीद रसीद", "ಖರೀದಿ ರಸೀದಿ");
  return (
    <section className="ledger detail">
      <div className="head">
        <h2>{title}</h2>
        <button
          className="outline"
          disabled={busy}
          onClick={() => {
            clear();
            void load();
          }}
        >
          <RefreshCw size={16} />
          {t("Refresh", "रीफ़्रेश", "ನವೀಕರಿಸಿ")}
        </button>
      </div>
      {unavailable ? (
        <p role="alert">
          {t(
            "Records unavailable. Check connectivity and migration 004.",
            "कनेक्शन और माइग्रेशन 004 जाँचें।",
            "ಸಂಪರ್ಕ ಮತ್ತು ಮೈಗ್ರೇಶನ್ 004 ಪರಿಶೀಲಿಸಿ.",
          )}
        </p>
      ) : (
        <>
          <div role="status">{busy ? "…" : message}</div>
          <fieldset disabled={busy}>
            <div className="head filters">
              {role === "admin" && (
                <select
                  aria-label={all}
                  value={centre}
                  onChange={(e) => {
                    filter(e.target.value);
                    clear();
                    select("");
                  }}
                >
                  <option value="">{all}</option>
                  {[
                    ...new Map(
                      rows.map((r) => [r.centre_id, r.centre]),
                    ).entries(),
                  ].map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              )}
              <select
                aria-label="Status"
                value={status}
                onChange={(e) => {
                  limit(e.target.value);
                  clear();
                  select("");
                }}
              >
                <option value="">
                  {t("All statuses", "सभी स्थितियाँ", "ಎಲ್ಲ ಸ್ಥಿತಿಗಳು")}
                </option>
                {Object.entries(labels).map(([id, text]) => (
                  <option key={id} value={id}>
                    {text}
                  </option>
                ))}
              </select>
            </div>
            <div className="totals">
              {[
                [t("Visits", "यात्राएँ", "ಭೇಟಿಗಳು"), filtered.length],
                [t("Outstanding", "बकाया", "ಬಾಕಿ ಮೊತ್ತ"), sum(false)],
                [labels.paid, sum(true)],
              ].map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <b>{value}</b>
                </div>
              ))}
            </div>
            {!row ? (
              <p>{t("No matching visits.", "कोई रिकॉर्ड नहीं।", "ದಾಖಲೆಗಳಿಲ್ಲ.")}</p>
            ) : (
              <div className="records">
                <aside>
                  {filtered.map((r) => (
                    <button
                      key={r.id}
                      aria-pressed={r.id === row.id}
                      onClick={() => {
                        clear();
                        select(r.id);
                        if (innerWidth < 801)
                          detail.current?.scrollIntoView({ block: "start" });
                      }}
                    >
                      <b>
                        {token(r)} · {r.crop}
                      </b>
                      <span>{r.centre}</span>
                      <em>{labels[r.payment || r.status]}</em>
                      {r.amount !== null && <strong>{money(r.amount)}</strong>}
                    </button>
                  ))}
                </aside>
                <article ref={detail} className="card record">
                  <small>
                    <ClipboardList size={18} />
                    {row.status === "approved" ? receipt : labels[row.status]}
                  </small>
                  <h3>
                    {token(row)} · {row.crop}
                  </h3>
                  <p>
                    {row.centre} · {row.declared} kg
                  </p>
                  <p>{stamp(row.scheduled)}</p>
                  {error && <p role="alert">{error}</p>}
                  {row.status === "inspecting" &&
                    role === "operator" &&
                    !stage && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          review(reject ? "rejected" : "approved");
                        }}
                      >
                        <div className="fields">
                          {input(weight, measured, weigh, 9999999999.99)}
                          <label>
                            {quality}
                            <select
                              value={grade}
                              onChange={(e) => gradeAs(e.target.value)}
                            >
                              {["A", "B", "C", "Unfit"].map((g) => (
                                <option key={g}>{g}</option>
                              ))}
                            </select>
                          </label>
                          {!reject && (
                            <>
                              {input(
                                quantity,
                                accepted,
                                accept,
                                Number(measured) || 9999999999.99,
                              )}
                              {input(rateLabel, rate, price, 99999999.99)}
                            </>
                          )}
                        </div>
                        {reject ? (
                          <label>
                            {why}
                            <input
                              value={reason}
                              maxLength={300}
                              required
                              pattern=".*\S.*"
                              onChange={(e) => explain(e.target.value)}
                            />
                          </label>
                        ) : (
                          <div className="amount">
                            {t("Total payable", "कुल देय", "ಒಟ್ಟು ಮೊತ್ತ")}{" "}
                            <b>{money(amount)}</b>
                          </div>
                        )}
                        <button className="btn" disabled={!reject && !amount}>
                          {reject ? rejectLabel : approve}
                          <ArrowRight size={17} />
                        </button>
                      </form>
                    )}

                  {row.status !== "inspecting" && (
                    <>
                      <dl>
                        {[
                          [quality, row.grade],
                          [weight, row.measured],
                          [quantity, row.accepted],
                          [rateLabel, row.rate],
                          [why, row.reason],
                          [
                            t("Decision", "निर्णय", "ತೀರ್ಮಾನ"),
                            labels[row.status],
                          ],
                          [
                            t("Recorded", "दर्ज", "ದಾಖಲಾಗಿದೆ"),
                            row.decided && stamp(row.decided),
                          ],
                        ].map(
                          ([k, v]) =>
                            v != null && (
                              <div key={k}>
                                <dt>{k}</dt>
                                <dd>{v}</dd>
                              </div>
                            ),
                        )}
                      </dl>
                      {row.amount !== null && (
                        <div className="amount">
                          {t("Total", "कुल", "ಒಟ್ಟು")} <b>{money(row.amount)}</b>
                        </div>
                      )}
                      {row.payment && (
                        <>
                          <h3>
                            {t("Payment", "भुगतान", "ಪಾವತಿ")} ·{" "}
                            {labels[row.payment]}
                          </h3>
                          {row.updated && <p>{stamp(row.updated)}</p>}
                          {row.reference && (
                            <p>
                              {refLabel} · {row.reference}
                            </p>
                          )}
                          <button
                            className="outline print"
                            onClick={() => window.print()}
                          >
                            <Printer size={16} />
                            {t(
                              "Print or save PDF",
                              "प्रिंट या PDF",
                              "ಮುದ್ರಿಸಿ ಅಥವಾ PDF",
                            )}
                          </button>
                          {role !== "farmer" &&
                            !stage &&
                            row.payment !== "paid" && (
                              <div className="controls">
                                <p>
                                  {t(
                                    "Status tracking only. No funds are transferred.",
                                    "केवल स्थिति दर्ज होगी। पैसा नहीं भेजा जाएगा।",
                                    "ಸ್ಥಿತಿ ಮಾತ್ರ. ಹಣ ವರ್ಗಾವಣೆ ಇಲ್ಲ.",
                                  )}
                                </p>
                                {row.payment === "processing" ? (
                                  <>
                                    <button
                                      className="outline"
                                      onClick={() => review("failed")}
                                    >
                                      {t("Mark failed", "विफल दर्ज करें", "ವಿಫಲ")}
                                    </button>
                                    <button
                                      className="btn"
                                      onClick={() => review("paid")}
                                    >
                                      {t(
                                        "Record payment",
                                        "भुगतान दर्ज करें",
                                        "ಪಾವತಿ ದಾಖಲಿಸಿ",
                                      )}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    className="btn"
                                    onClick={() => review("processing")}
                                  >
                                    {row.payment === "failed"
                                      ? t(
                                          "Retry processing",
                                          "फिर प्रयास करें",
                                          "ಮರುಪ್ರಯತ್ನಿಸಿ",
                                        )
                                      : t(
                                          "Mark processing",
                                          "प्रक्रियाधीन दर्ज करें",
                                          "ಪ್ರಕ್ರಿಯೆ ಆರಂಭಿಸಿ",
                                        )}
                                  </button>
                                )}
                              </div>
                            )}
                        </>
                      )}
                    </>
                  )}
                  {stage && (
                    <form
                      className="confirm"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void save();
                      }}
                    >
                      <h3>
                        {t("Confirm status", "स्थिति की पुष्टि", "ಸ್ಥಿತಿ ದೃಢೀಕರಿಸಿ")} ·{" "}
                        {labels[stage]}
                      </h3>
                      {deciding && (
                        <p>
                          {measured} kg · {quality} {grade} ·{" "}
                          {stage === "approved"
                            ? accepted +
                              " kg × ₹" +
                              rate +
                              " = " +
                              money(amount)
                            : reason}
                        </p>
                      )}
                      {stage === "paid" && (
                        <label>
                          {refLabel}
                          <input
                            required
                            pattern=".*\S.*"
                            maxLength={100}
                            value={reference}
                            onChange={(e) => referenceAs(e.target.value)}
                          />
                        </label>
                      )}
                      <p>
                        {deciding
                          ? t(
                              "Final decision. Check all values before saving.",
                              "अंतिम निर्णय। सभी मान जाँचें।",
                              "ಅಂತಿಮ ತೀರ್ಮಾನ. ಅಂಕಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
                            )
                          : t(
                              "Record only a verified external status. No money will move.",
                              "केवल सत्यापित स्थिति दर्ज करें।",
                              "ದೃಢೀಕೃತ ಸ್ಥಿತಿ ಮಾತ್ರ ದಾಖಲಿಸಿ.",
                            )}
                      </p>
                      <div className="actions">
                        <button
                          type="button"
                          className="outline"
                          onClick={() => review("")}
                        >
                          {t("Back", "वापस", "ಹಿಂದೆ")}
                        </button>
                        <button className="btn">
                          <CheckCircle2 size={17} />
                          {t("Confirm", "पुष्टि करें", "ದೃಢೀಕರಿಸಿ")}
                        </button>
                      </div>
                    </form>
                  )}
                </article>
              </div>
            )}
          </fieldset>
        </>
      )}
    </section>
  );
}
