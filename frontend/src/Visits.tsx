import { load as forecast } from "./ml/predict";
import { Position } from "./Queue";
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CalendarDays, RefreshCw, TicketCheck, Printer } from "lucide-react";
import { supabase as db } from "./lib/supabase";
type Visit = {
  slot_id: string;
  centre_id: string;
  centre: string;
  crop: string;
  starts_at: string;
  ends_at: string;
};
type Slot = Visit & { remaining: number; capacity: number; mine: boolean };
type Ticket = Visit & {
  booking_id: string;
  token: string;
  quantity_kg: number;
  status: string;
};
type Props = {
  initial: string;
  t: (a: string, b: string, c: string) => string;
  lang: number;
};
const day = (date: string) =>
  new Date(date).toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
const unique = (values: string[]) => [...new Set(values)];
const number = (v: Ticket) => "KQ-" + v.token.padStart(4, "0");
export function Visits({ initial, t, lang }: Props) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [centre, setCentre] = useState(initial);
  const [crop, setCrop] = useState("");
  const [date, setDate] = useState("");
  const [choice, pick] = useState("");
  const [kg, weigh] = useState("");
  const [active, open] = useState("");
  const [move, reschedule] = useState<Ticket>();
  const [cancel, ask] = useState(false);
  const [review, confirm] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, fail] = useState("");
  const [failed, setFailed] = useState(false);
  const [notice, notify] = useState("");
  const locale = ["en-IN", "hi-IN", "kn-IN"][lang];
  const format = (v: string, opts: Intl.DateTimeFormatOptions) =>
    new Date(v).toLocaleString(locale, { ...opts, timeZone: "Asia/Kolkata" });
  const label = (d: string) =>
    format(d + "T00:00:00+05:30", {
      day: "numeric",
      month: "short",
      weekday: "short",
      year: "numeric",
    });
  const time = (v: string) =>
    format(v, { hour: "2-digit", minute: "2-digit", hour12: false });
  const range = (v: Visit) => time(v.starts_at) + " – " + time(v.ends_at);
  const reset = () => {
    setDate("");
    pick("");
    confirm(false);
    ask(false);
    reschedule(undefined);
    weigh("");
    fail("");
    notify("");
  };
  const load = async () => {
    if (!db) return;
    setBusy(true);
    const [options, list] = await Promise.all([
      db.rpc("slot_options"),
      db.rpc("my_tickets"),
    ]);
    setFailed(!!(options.error || list.error));
    if (!options.error && !list.error) {
      setSlots(options.data);
      setTickets(list.data);
    }
    setBusy(false);
  };
  useEffect(() => {
    void load();
  }, []);
  const centres = unique(slots.map((s) => s.centre_id));
  const current = centre || centres[0];
  const at = slots.filter((s) => s.centre_id === current);
  const crops = unique(at.map((s) => s.crop));
  const selectedCrop = move?.crop || (crops.includes(crop) ? crop : crops[0]);
  const matching = at.filter((s) => s.crop === selectedCrop);
  const days = unique(matching.map((s) => day(s.starts_at))).sort();
  const selectedDate =
    (days.includes(date) ? date : "") ||
    days.find((d) =>
      matching.some(
        (s) => day(s.starts_at) === d && !s.mine && s.remaining > 0,
      ),
    ) ||
    days[0];
  const today = matching.filter((s) => day(s.starts_at) === selectedDate);
  const now = Date.now();
  const eligible = today.filter((s) => !s.mine && s.remaining > 0);
  const supported = eligible.every((s) => forecast(s, now) !== null);
  const rank = (s: Slot) =>
    supported ? forecast(s, now)! : 1 - s.remaining / s.capacity;
  const best = eligible.sort(
    (a, b) =>
      rank(a) - rank(b) || Date.parse(a.starts_at) - Date.parse(b.starts_at),
  )[0];
  const selected = today.find(
    (s) => s.slot_id === choice && !s.mine && s.remaining > 0,
  );
  const ticket = tickets.find((v) => v.booking_id === active);
  const change = t("Reschedule", "समय बदलें", "ಸಮಯ ಬದಲಿಸಿ");
  const remove = t("Cancel booking", "बुकिंग रद्द करें", "ಬುಕಿಂಗ್ ರದ್ದುಮಾಡಿ");
  const back = t("Go back", "वापस", "ಹಿಂದೆ");
  const book = t("Book a slot", "स्लॉट बुक करें", "ಸಮಯ ಕಾಯ್ದಿರಿಸಿ");
  const save = async () => {
    if (!db || busy) return;
    setBusy(true);
    fail("");
    notify("");
    const result =
      cancel && ticket
        ? await db.rpc("change_visit", {
            p_booking: ticket.booking_id,
            p_target: null,
          })
        : move
          ? await db.rpc("change_visit", {
              p_booking: move.booking_id,
              p_target: selected!.slot_id,
            })
          : await db.rpc("book_slot", {
              p_slot: selected!.slot_id,
              p_quantity_kg: Number(kg),
            });
    if (result.error) {
      confirm(false);
      ask(false);
      pick("");
      fail(
        result.error.code === "23505"
          ? t(
              "You already booked this slot.",
              "यह स्लॉट पहले से बुक है।",
              "ಈ ಸಮಯವನ್ನು ಈಗಾಗಲೇ ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.",
            )
          : result.error.message === "Slot full"
            ? t(
                "That slot just filled. Pick another time.",
                "स्लॉट भर गया। दूसरा समय चुनें।",
                "ಸಮಯ ಭರ್ತಿಯಾಗಿದೆ. ಬೇರೆ ಸಮಯ ಆಯ್ಕೆ ಮಾಡಿ.",
              )
            : t(
                "Could not confirm the change. Check your tickets before retrying.",
                "फिर प्रयास से पहले टोकन जाँचें।",
                "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಟೋಕನ್ ಪರಿಶೀಲಿಸಿ.",
              ),
      );
    } else {
      reset();
      open(result.data || "");
      notify(
        cancel
          ? t("Booking cancelled", "बुकिंग रद्द हुई", "ಬುಕಿಂಗ್ ರದ್ದಾಗಿದೆ")
          : t("Booking confirmed", "बुकिंग सफल", "ಬುಕಿಂಗ್ ದೃಢಪಟ್ಟಿದೆ"),
      );
    }
    await load();
  };
  const summary = (v: Visit, amount: string | number) => (
    <>
      <h3>{v.centre}</h3>
      <p>
        {v.crop} · {amount} kg
      </p>
      <b>{label(day(v.starts_at))}</b>
      <p>{range(v)} IST</p>
    </>
  );
  const editable =
    ticket &&
    ticket.status === "booked" &&
    Date.parse(ticket.starts_at) > Date.now();
  return (
    <section className="detail visits" aria-busy={busy}>
      <div className="visitbar">
        <h2>{t("My visits", "मेरी यात्राएँ", "ನನ್ನ ಭೇಟಿಗಳು")}</h2>
        <button
          disabled={busy}
          onClick={() => {
            reset();
            void load();
          }}
        >
          <RefreshCw size={16} />
          {t("Refresh", "रीफ़्रेश", "ನವೀಕರಿಸಿ")}
        </button>
      </div>
      <div role="status">
        {busy ? t("Please wait…", "प्रतीक्षा करें…", "ದಯವಿಟ್ಟು ಕಾಯಿರಿ…") : notice}
      </div>
      {error && <p role="alert">{error}</p>}
      {failed ? (
        <p role="alert">
          {t(
            "Could not load visits. Refresh to retry.",
            "यात्राएँ नहीं मिलीं। रीफ़्रेश करें।",
            "ಭೇಟಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಿಲ್ಲ. ನವೀಕರಿಸಿ.",
          )}
        </p>
      ) : (
        <fieldset disabled={busy} className="visitgrid">
          <div>
            {ticket ? (
              <article className="card pass">
                <small>
                  <TicketCheck />
                  {t("Digital token", "डिजिटल टोकन", "ಡಿಜಿಟಲ್ ಟೋಕನ್")}
                </small>
                <h2>{number(ticket)}</h2>
                {summary(ticket, ticket.quantity_kg)}
                <QRCodeSVG
                  size={158}
                  marginSize={4}
                  value={"kisanq:visit:" + ticket.booking_id}
                  title="KisanQ QR"
                />
                <Position
                  key={ticket.booking_id}
                  id={ticket.booking_id}
                  fallback={ticket.status}
                  t={t}
                  update={(status) =>
                    setTickets((old) =>
                      old.map((v) =>
                        v.booking_id === ticket.booking_id
                          ? { ...v, status }
                          : v,
                      ),
                    )
                  }
                />
                <button className="btn" onClick={() => window.print()}>
                  <Printer size={17} />
                  {t("Print or save PDF", "प्रिंट या PDF", "ಮುದ್ರಿಸಿ ಅಥವಾ PDF")}
                </button>
                {editable &&
                  (cancel ? (
                    <>
                      <p>
                        {t(
                          "Cancel this visit? Your token will stop working.",
                          "बुकिंग रद्द करें? टोकन अमान्य होगा।",
                          "ಬುಕಿಂಗ್ ರದ್ದುಮಾಡಬೇಕೆ? ಟೋಕನ್ ಅಮಾನ್ಯವಾಗುತ್ತದೆ.",
                        )}
                      </p>
                      <button className="outline" onClick={() => ask(false)}>
                        {back}
                      </button>
                      <button className="danger" onClick={save}>
                        {remove}
                      </button>
                    </>
                  ) : (
                    <div className="visitbar">
                      <button
                        onClick={() => {
                          reset();
                          reschedule(ticket);
                          setCentre(ticket.centre_id);
                          setCrop(ticket.crop);
                          weigh(String(ticket.quantity_kg));
                          open("");
                        }}
                      >
                        {change}
                      </button>
                      <button
                        className="danger"
                        onClick={() => {
                          notify("");
                          ask(true);
                        }}
                      >
                        {remove}
                      </button>
                    </div>
                  ))}
              </article>
            ) : review && selected ? (
              <article className="card">
                <small>
                  {t("Review your visit", "बुकिंग की जाँच करें", "ಭೇಟಿ ಪರಿಶೀಲಿಸಿ")}
                </small>
                {summary(selected, kg)}
                <div className="actions">
                  <button className="outline" onClick={() => confirm(false)}>
                    {back}
                  </button>
                  <button className="btn" onClick={save}>
                    {move
                      ? change
                      : t("Confirm booking", "बुकिंग पक्की करें", "ದೃಢೀಕರಿಸಿ")}
                  </button>
                </div>
              </article>
            ) : (
              <form
                className="card"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (selected) {
                    confirm(true);
                    window.scrollTo(0, 0);
                  }
                }}
              >
                <small>
                  <CalendarDays />
                  {move ? change : book}
                </small>
                <label>
                  {t("Centre", "केंद्र", "ಕೇಂದ್ರ")}
                  <select
                    disabled={!!move}
                    value={current || ""}
                    onChange={(e) => {
                      setCentre(e.target.value);
                      setCrop("");
                      setDate("");
                      pick("");
                    }}
                  >
                    {unique([...centres, ...(current ? [current] : [])]).map(
                      (id) => (
                        <option key={id} value={id}>
                          {slots.find((s) => s.centre_id === id)?.centre ||
                            move?.centre ||
                            t("No slots", "स्लॉट नहीं", "ಸಮಯವಿಲ್ಲ")}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                {days.length ? (
                  <>
                    <div className="pair">
                      <label>
                        {t("Crop", "फसल", "ಬೆಳೆ")}
                        <select
                          disabled={!!move}
                          value={selectedCrop}
                          onChange={(e) => {
                            setCrop(e.target.value);
                            setDate("");
                            pick("");
                          }}
                        >
                          {crops.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        {t("Quantity (kg)", "मात्रा (kg)", "ಪ್ರಮಾಣ (kg)")}
                        <input
                          required
                          type="number"
                          value={kg}
                          min="0.01"
                          max="9999999999.99"
                          step="0.01"
                          inputMode="decimal"
                          readOnly={!!move}
                          onChange={(e) => weigh(e.target.value)}
                        />
                      </label>
                    </div>
                    <label>
                      {t("Visit date", "तारीख", "ದಿನಾಂಕ")}
                      <select
                        value={selectedDate}
                        onChange={(e) => {
                          setDate(e.target.value);
                          pick("");
                        }}
                      >
                        {days.map((d) => (
                          <option key={d} value={d}>
                            {label(d)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p>
                      {t(
                        "IST · Lowest forecast load, or lowest booked share when unavailable.",
                        "भारतीय समय · कम अनुमानित भीड़ या कम बुकिंग का सुझाव",
                        "ಭಾರತೀಯ ಸಮಯ · ಕಡಿಮೆ ಅಂದಾಜು ಅಥವಾ ಕಡಿಮೆ ಬುಕಿಂಗ್ ಸಲಹೆ",
                      )}
                    </p>
                    <div className="pair">
                      {today.map((s) => (
                        <button
                          type="button"
                          key={s.slot_id}
                          aria-pressed={selected === s}
                          disabled={s.mine || !s.remaining}
                          className="window"
                          onClick={() => {
                            pick(s.slot_id);
                            fail("");
                            notify("");
                          }}
                        >
                          <b>{range(s)}</b>
                          <span>
                            {s.mine
                              ? t("Already booked", "पहले से बुक", "ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ")
                              : !s.remaining
                                ? t("Full", "भरा हुआ", "ಭರ್ತಿಯಾಗಿದೆ")
                                : s.remaining +
                                  " / " +
                                  s.capacity +
                                  " " +
                                  t("available", "उपलब्ध", "ಲಭ್ಯ")}
                          </span>
                          {eligible.includes(s) && supported && (
                            <small>
                              {t(
                                "Synthetic forecast",
                                "कृत्रिम अनुमान",
                                "ಕೃತಕ ಅಂದಾಜು",
                              )}{" "}
                              · {Math.round(rank(s) * 100)}%
                            </small>
                          )}
                          {best === s && (
                            <strong>
                              {t("Recommended", "सुझाव", "ಶಿಫಾರಸು")}
                            </strong>
                          )}
                        </button>
                      ))}
                    </div>
                    <button className="btn" disabled={!selected}>
                      {t("Review booking", "बुकिंग देखें", "ಬುಕಿಂಗ್ ಪರಿಶೀಲಿಸಿ")}
                    </button>
                  </>
                ) : (
                  !busy && (
                    <p>
                      {t(
                        "No upcoming slots at this centre.",
                        "इस केंद्र पर स्लॉट नहीं हैं।",
                        "ಈ ಕೇಂದ್ರದಲ್ಲಿ ಸಮಯವಿಲ್ಲ.",
                      )}
                    </p>
                  )
                )}
                {move && (
                  <button
                    type="button"
                    className="outline"
                    onClick={() => {
                      open(move.booking_id);
                      reset();
                    }}
                  >
                    {back}
                  </button>
                )}
              </form>
            )}
          </div>
          <aside className="card">
            <h3>{t("My tokens", "मेरे टोकन", "ನನ್ನ ಟೋಕನ್‌ಗಳು")}</h3>
            {active && (
              <button
                className="outline"
                onClick={() => {
                  reset();
                  open("");
                }}
              >
                {book}
              </button>
            )}
            {!tickets.length && !busy && (
              <p>
                {t(
                  "Your digital token will appear here after booking.",
                  "बुकिंग के बाद टोकन यहाँ दिखेगा।",
                  "ಬುಕಿಂಗ್ ನಂತರ ಟೋಕನ್ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
                )}
              </p>
            )}
            {tickets.map((v) => (
              <button
                className="ticketlink"
                key={v.booking_id}
                onClick={() => {
                  reset();
                  open(v.booking_id);
                  window.scrollTo(0, 0);
                }}
              >
                <b>
                  {number(v)} · {v.crop}
                </b>
                <p>{v.centre}</p>
                {label(day(v.starts_at))} · {time(v.starts_at)}
              </button>
            ))}
          </aside>
        </fieldset>
      )}
    </section>
  );
}
