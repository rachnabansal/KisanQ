import { wait } from "./ml/predict";
import { useState, useRef, useEffect, useCallback } from "react";
import { Camera, RefreshCw, Clock3, Users, MapPin } from "lucide-react";
import { supabase as db } from "./lib/supabase";
type T = (en: string, hi: string, kn: string) => string;
type Entry = {
  token: string;
  status: string;
  counter: string | null;
  crop: string;
};
type Board = {
  centre_id: string;
  centre: string;
  counters: number;
  rows: Entry[];
  status: string;
  counter: string | null;
  ahead: number | null;
  minutes: number | null;
};
const name = (token: string) => "KQ-" + token.padStart(4, "0");
function useBoard(booking: string | null) {
  const [board, setBoard] = useState<Board>();
  const [live, connect] = useState(false);
  const [error, fail] = useState("");
  const seq = useRef(0);
  const refresh = useCallback(async () => {
    if (!db) return;
    const request = ++seq.current;
    const { data, error } = await db.rpc("queue_board", { p_booking: booking });
    if (request !== seq.current) return;
    if (error || !data?.centre_id) {
      fail(error?.code === "PGRST202" ? "setup" : "offline");
      setBoard(undefined);
      return;
    }
    fail("");
    setBoard(data);
  }, [booking]);
  useEffect(() => {
    void refresh();
    return () => {
      seq.current++;
    };
  }, [refresh]);
  const id = board?.centre_id;
  useEffect(() => {
    if (!db || !id) {
      if (error === "offline") {
        const retry = setInterval(refresh, 15000);
        return () => clearInterval(retry);
      }
      return;
    }
    const client = db;
    const channel = client
      .channel("queue-" + id)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue_state",
          filter: "centre_id=eq." + id,
        },
        () => void refresh(),
      )
      .subscribe((status) => {
        connect(status === "SUBSCRIBED");
        if (status === "SUBSCRIBED") void refresh();
      });
    const timer = setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      void client.removeChannel(channel);
      connect(false);
    };
  }, [id, refresh, error]);
  return { board, live, error, refresh };
}
function Sync({ state, t }: { state: ReturnType<typeof useBoard>; t: T }) {
  return (
    <div className="sync">
      <span>
        {state.error === "setup"
          ? t("Queue setup pending", "कतार सेटअप बाकी है", "ಸರದಿ ಸಿದ್ಧವಾಗಿಲ್ಲ")
          : state.error
            ? t("Queue unavailable", "कतार उपलब्ध नहीं", "ಸರದಿ ಲಭ್ಯವಿಲ್ಲ")
            : state.live
              ? t("Live updates", "लाइव अपडेट", "ನೇರ ಮಾಹಿತಿ")
              : state.board
                ? t(
                    "Refreshes every 15 seconds",
                    "हर 15 सेकंड में अपडेट",
                    "ಪ್ರತಿ 15 ಸೆಕೆಂಡಿಗೆ ನವೀಕರಣ",
                  )
                : "…"}
      </span>
      <button
        type="button"
        onClick={state.refresh}
        aria-label={t("Refresh queue", "कतार अपडेट करें", "ಸರದಿ ನವೀಕರಿಸಿ")}
      >
        <RefreshCw size={16} />
      </button>
    </div>
  );
}

export function Position({
  id,
  t,
  fallback,
  update,
}: {
  id: string;
  t: T;
  fallback: string;
  update: (status: string) => void;
}) {
  const state = useBoard(id);
  const b = state.board;
  const status = b?.status ?? fallback;
  useEffect(() => {
    if (b?.status && b.status !== fallback) update(b.status);
  }, [b?.status, fallback, update]);
  const messages: Record<string, string> = {
    booked: t(
      "Show this QR at check-in",
      "प्रवेश पर QR दिखाएँ",
      "ಪ್ರವೇಶದ ವೇಳೆ QR ತೋರಿಸಿ",
    ),
    waiting: t("In the queue", "कतार में", "ಸರದಿಯಲ್ಲಿದೆ"),
    called: t("Please go to counter", "काउंटर पर जाएँ", "ಕೌಂಟರ್‌ಗೆ ಹೋಗಿ"),
    processing: t(
      "In service at counter",
      "काउंटर पर प्रक्रिया जारी",
      "ಸೇವೆಯ ಕೌಂಟರ್",
    ),
    missed: t(
      "Missed call · See the operator",
      "बारी छूटी · संचालक से मिलें",
      "ಸರದಿ ತಪ್ಪಿದೆ · ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ",
    ),
    completed: t("Visit completed", "सेवा पूरी हुई", "ಭೇಟಿ ಪೂರ್ಣಗೊಂಡಿದೆ"),
    cancelled: t("Cancelled", "रद्द", "ರದ್ದಾಗಿದೆ"),
  };
  return (
    <section className="position" aria-live="polite">
      <h3>
        {messages[status] || status} {b?.counter}
      </h3>
      {b && status === "waiting" && (
        <>
          {wait(b) !== null && (
            <strong>
              {t("Synthetic forecast", "कृत्रिम अनुमान", "ಕೃತಕ ಅಂದಾಜು")} ·{" "}
              {wait(b)} {t("min", "मिनट", "ನಿಮಿಷ")}
            </strong>
          )}
          <div className="queueStats">
            <span>
              <Users size={18} />
              {t("Ahead", "आगे", "ಮುಂದೆ")} <b>{b.ahead}</b>
            </span>
            <span>
              <Clock3 size={18} />
              {b.minutes === null
                ? t("Paused", "रुका हुआ", "ವಿರಾಮ")
                : t("Est. wait", "अनुमान", "ಅಂದಾಜು") +
                  " " +
                  b.minutes +
                  " " +
                  t("min", "मिनट", "ನಿಮಿಷ")}
            </span>
          </div>
          <p>
            {t(
              "Estimate uses 5 minutes per visit.",
              "प्रति किसान 5 मिनट का अनुमान।",
              "ಪ್ರತಿ ಭೇಟಿಗೆ 5 ನಿಮಿಷಗಳ ಅಂದಾಜು.",
            )}
          </p>
        </>
      )}
      <Sync state={state} t={t} />
    </section>
  );
}

function CameraScan({
  read,
  stop,
  t,
}: {
  read: (raw: string) => void;
  stop: () => void;
  t: T;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, fail] = useState(false);
  useEffect(() => {
    let stream: MediaStream | undefined,
      closed = false,
      timer: number | undefined;
    const close = () => {
      closed = true;
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
    async function start() {
      try {
        const { default: decode } = await import("jsqr");
        if (closed) return;
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        const v = video.current;
        if (closed || !v) {
          close();
          return;
        }
        v.srcObject = stream;
        await v.play();
        if (closed) return;
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        timer = window.setInterval(() => {
          if (!v.videoWidth) return;
          canvas.width = Math.min(720, v.videoWidth);
          canvas.height = Math.round(
            (canvas.width * v.videoHeight) / v.videoWidth,
          );
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
          const qr = decode(
            ctx.getImageData(0, 0, canvas.width, canvas.height).data,
            canvas.width,
            canvas.height,
          );
          if (qr) {
            close();
            read(qr.data);
          }
        }, 240);
      } catch {
        if (!closed) fail(true);
        close();
      }
    }
    void start();
    return close;
  }, []);
  return (
    <div>
      {error ? (
        <p role="alert">
          {t(
            "Camera unavailable. Enter the token instead.",
            "कैमरा उपलब्ध नहीं। टोकन डालें।",
            "ಕ್ಯಾಮೆರಾ ಲಭ್ಯವಿಲ್ಲ. ಟೋಕನ್ ನೀಡಿ.",
          )}
        </p>
      ) : (
        <video ref={video} muted playsInline />
      )}
      <button type="button" onClick={stop}>
        {t("Close camera", "कैमरा बंद करें", "ಕ್ಯಾಮೆರಾ ಮುಚ್ಚಿ")}
      </button>
    </div>
  );
}

export function Operator({ t }: { t: T }) {
  const state = useBoard(null);
  const b = state.board;
  const [ref, setRef] = useState("");
  const [scan, camera] = useState(false);
  const [busy, lock] = useState(false);
  const [error, fail] = useState("");
  const [message, notify] = useState("");
  const counter = t("Counter", "काउंटर", "ಕೌಂಟರ್");
  const check = t("Check in", "चेक इन", "ಚೆಕ್ ಇನ್");
  const waiting = b?.rows.filter((r) => r.status === "waiting") ?? [];
  const missed = b?.rows.filter((r) => r.status === "missed") ?? [];
  const act = async (
    action: string,
    token: string | null = null,
    n: number | null = null,
  ) => {
    if (!db || busy) return;
    fail("");
    notify("");
    lock(true);
    const result = await db.rpc("queue_action", {
      p_action: action,
      p_ref: token,
      p_counter: n,
    });
    if (result.error)
      fail(
        action === "checkin"
          ? t(
              "Check the token, visit date and centre. Already checked-in tokens cannot be reused.",
              "टोकन, तारीख और केंद्र जाँचें।",
              "ಟೋಕನ್, ದಿನಾಂಕ ಮತ್ತು ಕೇಂದ್ರ ಪರಿಶೀಲಿಸಿ.",
            )
          : t(
              "Action unavailable. Check the updated queue.",
              "कतार जाँचें और पुनः प्रयास करें।",
              "ಸರದಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
            ),
      );
    else {
      if (action === "checkin") setRef("");
      notify(
        action === "capacity"
          ? t("Counters updated", "काउंटर बदले गए", "ಕೌಂಟರ್ ನವೀಕರಿಸಲಾಗಿದೆ")
          : name(result.data) + " · " + t("Updated", "अपडेट हुआ", "ನವೀಕರಿಸಲಾಗಿದೆ"),
      );
    }
    await state.refresh();
    lock(false);
  };
  const read = (raw: string) => {
    camera(false);
    fail("");
    setRef("");
    if (/^kisanq:visit:[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(raw))
      setRef(raw);
    else fail(t("Invalid KisanQ QR", "गलत QR", "ತಪ್ಪಾದ QR"));
  };
  return (
    <section className="detail queue">
      <div className="visitbar">
        <h2>{t("Queue desk", "कतार प्रबंधन", "ಸರದಿ ನಿರ್ವಹಣೆ")}</h2>
        <Sync state={state} t={t} />
      </div>
      {b && (
        <>
          <p className="place">
            <MapPin size={18} />
            {b.centre}
          </p>
          {error && <p role="alert">{error}</p>}
          <strong role="status">{message}</strong>
          <fieldset disabled={busy} className="visitgrid">
            <div>
              <form
                className="card"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (ref)
                    void act(
                      "checkin",
                      ref.startsWith("kisanq:")
                        ? ref
                        : ref.replace(/^KQ-/i, "").replace(/^0+/, ""),
                    );
                }}
              >
                <small>{t("Today's arrivals", "आज के आगमन", "ಇಂದಿನ ಆಗಮನ")}</small>
                <div className="actions">
                  <input
                    required
                    aria-label={t("Token number", "टोकन नंबर", "ಟೋಕನ್ ಸಂಖ್ಯೆ")}
                    maxLength={24}
                    pattern="(?:[Kk][Qq]-)?[0-9]+"
                    placeholder="KQ-0023"
                    readOnly={ref.startsWith("kisanq:")}
                    value={
                      ref.startsWith("kisanq:")
                        ? t("QR scanned", "QR स्कैन हुआ", "QR ಸ್ಕ್ಯಾನ್ ಆಗಿದೆ")
                        : ref
                    }
                    onChange={(e) => setRef(e.target.value.trim())}
                  />
                  <button className="btn" disabled={!ref || scan}>
                    {check}
                  </button>
                  {ref.startsWith("kisanq:") ? (
                    <button type="button" onClick={() => setRef("")}>
                      {t("Clear", "हटाएँ", "ತೆರವು")}
                    </button>
                  ) : (
                    !scan && (
                      <button
                        type="button"
                        className="outline"
                        onClick={() => camera(true)}
                      >
                        <Camera size={18} />
                        {t("Scan QR", "QR स्कैन", "QR ಸ್ಕ್ಯಾನ್")}
                      </button>
                    )
                  )}
                </div>
                {scan && (
                  <CameraScan t={t} stop={() => camera(false)} read={read} />
                )}
              </form>
              <article className="card">
                <div className="visitbar">
                  <h3>
                    {t("Active counters", "सक्रिय काउंटर", "ಸಕ್ರಿಯ ಕೌಂಟರ್‌ಗಳು")}
                  </h3>
                  <div className="queueStats">
                    <button
                      aria-label="Remove counter"
                      disabled={
                        !b.counters ||
                        b.rows.some((r) => Number(r.counter) === b.counters)
                      }
                      onClick={() => act("capacity", null, b.counters - 1)}
                    >
                      −
                    </button>
                    <b>{b.counters}</b>
                    <button
                      aria-label="Add counter"
                      disabled={b.counters >= 12}
                      onClick={() => act("capacity", null, b.counters + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                {Array.from({ length: b.counters }, (_, i) => {
                  const current = b.rows.find(
                    (r) => Number(r.counter) === i + 1,
                  );
                  return (
                    <div className="row" key={i}>
                      <div>
                        {counter} {i + 1}
                        <h3>
                          {current
                            ? name(current.token)
                            : t("Available", "खाली", "ಲಭ್ಯ")}
                        </h3>
                      </div>
                      {!current ? (
                        <button
                          className="btn"
                          disabled={!waiting.length}
                          onClick={() => act("call", null, i + 1)}
                        >
                          {t(
                            "Call next token",
                            "अगला टोकन बुलाएँ",
                            "ಮುಂದಿನ ಟೋಕನ್ ಕರೆ ಮಾಡಿ",
                          )}
                        </button>
                      ) : current.status === "called" ? (
                        <>
                          <button onClick={() => act("miss", current.token)}>
                            {t("Mark missed", "अनुपस्थित", "ಗೈರು")}
                          </button>
                          <button
                            className="btn"
                            onClick={() => act("start", current.token)}
                          >
                            {t("Start service", "सेवा शुरू करें", "ಸೇವೆ ಪ್ರಾರಂಭಿಸಿ")}
                          </button>
                        </>
                      ) : (
                        <button
                          className="btn"
                          onClick={() => act("complete", current.token)}
                        >
                          {t("Complete service", "सेवा पूरी करें", "ಸೇವೆ ಮುಗಿಸಿ")}
                        </button>
                      )}
                    </div>
                  );
                })}
              </article>
            </div>
            <aside className="card">
              <h3>
                {t("Waiting", "प्रतीक्षा", "ಕಾಯುತ್ತಿದ್ದಾರೆ")} · {waiting.length}
              </h3>
              {waiting.map((r, i) => (
                <div className="row" key={r.token}>
                  <b>
                    {i + 1}. {name(r.token)}
                  </b>
                  {r.crop}
                </div>
              ))}
              <h3>
                {t("Missed", "अनुपस्थित", "ಗೈರು")} · {missed.length}
              </h3>
              {missed.map((r) => (
                <div key={r.token} className="row">
                  <b>{name(r.token)}</b>
                  <button
                    className="outline"
                    onClick={() => act("requeue", r.token)}
                  >
                    {t("Rejoin queue", "फिर जोड़ें", "ಮತ್ತೆ ಸೇರಿಸಿ")}
                  </button>
                </div>
              ))}
            </aside>
          </fieldset>
        </>
      )}
    </section>
  );
}
