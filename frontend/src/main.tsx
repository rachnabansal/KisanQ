import { Account } from "./Account";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Globe,
  MapPin,
  Menu,
  X,
  Sprout,
  Warehouse,
  ChartNoAxesCombined,
  CalendarDays,
  Clock3,
  Wallet,
  Users,
  Ticket,
  Wheat,
  Search,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./index.css";

const routes = ["home", "centres", "guide", "farmer", "operator", "admin"];
const route = () => Math.max(0, routes.indexOf(location.hash.slice(1)));
const roles = [Sprout, Warehouse, ChartNoAxesCombined];
type Centre = { id: string; name: string; district: string; state: string };

function App() {
  const [page, go] = useState(route);
  const [lang, setLang] = useState(
    Number(localStorage.getItem("language")) || 0,
  );
  const [menu, toggle] = useState(false);
  const [centres, setCentres] = useState<Centre[]>([]);
  const [status, setStatus] = useState("loading");
  const [search, filter] = useState("");
  const [district, choose] = useState("");
  const [step, advance] = useState(0);
  const [sub, select] = useState(0);
  const t = (en: string, hi: string, kn: string) => [en, hi, kn][lang] || en;
  const names = [
    t("Home", "होम", "ಮುಖಪುಟ"),
    t("Centres", "केंद्र", "ಕೇಂದ್ರಗಳು"),
    t("How it works", "कैसे काम करता है", "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ"),
    t("Farmer", "किसान", "ರೈತ"),
    t("Operator", "संचालक", "ನಿರ್ವಾಹಕ"),
    t("Admin", "प्रशासक", "ಆಡಳಿತ"),
  ];
  const info = [
    t(
      "Plan your visit and track your token, crop and payment.",
      "अपनी यात्रा, टोकन, फसल और भुगतान देखें।",
      "ಭೇಟಿ, ಟೋಕನ್, ಬೆಳೆ ಮತ್ತು ಪಾವತಿ ಪರಿಶೀಲಿಸಿ.",
    ),
    t(
      "Manage arrivals, call tokens and oversee the queue.",
      "आगमन और कतार सँभालें और टोकन बुलाएँ।",
      "ಆಗಮನ ಮತ್ತು ಸರದಿಯನ್ನು ನಿರ್ವಹಿಸಿ.",
    ),
    t(
      "Monitor centre capacity and procurement activity.",
      "केंद्र क्षमता और खरीद की निगरानी करें।",
      "ಕೇಂದ್ರ ಸಾಮರ್ಥ್ಯ ಮತ್ತು ಖರೀದಿ ಪರಿಶೀಲಿಸಿ.",
    ),
  ];
  const load = async () => {
    setStatus("loading");
    try {
      const res = await fetch("/api/v1/centres", {
        signal: AbortSignal.timeout(8500),
      });
      if (!res.ok) throw Error();
      const rows = await res.json();
      if (!Array.isArray(rows)) throw Error();
      setCentres(rows);
      setStatus("ok");
    } catch {
      setStatus("error");
    }
  };
  useEffect(() => {
    void load();
    function change() {
      go(route());
      toggle(false);
      select(0);
      filter("");
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus();
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.documentElement.lang = ["en", "hi", "kn"][lang];
    document.title = names[page] + " · KisanQ";
    localStorage.setItem("language", String(lang));
  }, [lang, page]);
  const find = t("Find a centre", "केंद्र खोजें", "ಕೇಂದ್ರ ಹುಡುಕಿ");
  const portal = t("Farmer portal", "किसान पोर्टल", "ರೈತ ಪೋರ್ಟಲ್");
  const demo = t(
    "Interactive demo · Sample data only",
    "डेमो · केवल नमूना डेटा",
    "ಡೆಮೊ · ಮಾದರಿ ಮಾಹಿತಿ ಮಾತ್ರ",
  );
  const queue = t("Queue", "कतार", "ಸರದಿ"),
    payment = t("Payment", "भुगतान", "ಪಾವತಿ"),
    booking = t("Booking", "बुकिंग", "ಬುಕಿಂಗ್");
  const tabs = [booking, queue, payment];
  const steps = [
    t(
      "Choose a centre and a time slot for your crop.",
      "फसल के लिए केंद्र और समय चुनें।",
      "ಬೆಳೆಗೆ ಕೇಂದ್ರ ಮತ್ತು ಸಮಯ ಆಯ್ಕೆಮಾಡಿ.",
    ),
    t(
      "Check in with your token and follow the queue.",
      "टोकन से चेक इन करें और कतार देखें।",
      "ಟೋಕನ್ ನೀಡಿ ಸರದಿ ಪರಿಶೀಲಿಸಿ.",
    ),
    t(
      "Review accepted weight and payment status.",
      "स्वीकृत वजन और भुगतान देखें।",
      "ಸ್ವೀಕೃತ ತೂಕ ಮತ್ತು ಪಾವತಿ ಪರಿಶೀಲಿಸಿ.",
    ),
  ];
  const matches = centres.filter((c) =>
    (c.name + " " + c.state + " " + c.district)
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );
  const locationName = district || "Mysuru";
  const token = (n: number) => "KQ–0" + (18 + n);
  const next = t("Call next token", "अगला टोकन बुलाएँ", "ಮುಂದಿನ ಟೋಕನ್ ಕರೆ ಮಾಡಿ");
  const reset = t("Reset demo", "डेमो रीसेट करें", "ಡೆಮೊ ಮರುಹೊಂದಿಸಿ");
  const served = t("Now serving", "वर्तमान टोकन", "ಈಗಿನ ಟೋಕನ್");
  const waiting = t("Waiting", "प्रतीक्षा", "ಕಾಯುತ್ತಿದ್ದಾರೆ");
  const capacity = t("Capacity", "क्षमता", "ಸಾಮರ್ಥ್ಯ");
  const farmers = t("Farmers", "किसान", "ರೈತರು");
  const links = (start: number) =>
    routes.slice(start, start + 3).map((r, i) => (
      <a
        key={r}
        aria-current={page === start + i ? "page" : undefined}
        href={"#" + r}
        onClick={() => toggle(false)}
      >
        {names[start + i]}
      </a>
    ));
  const button = (id: number, label: string) => (
    <a className="btn" href={"#" + routes[id]}>
      {label}
      <ArrowRight size={18} />
    </a>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="brand" onClick={() => toggle(false)} href="#home">
            <img src="/mark.svg" width="39" alt="" />
            KisanQ
          </a>
          <nav className={menu ? "open" : ""}>
            {links(0)}
            <div className="mobile">{links(3)}</div>
          </nav>
          <label className="language">
            <Globe size={17} />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(+e.target.value)}
            >
              <option value="0">English</option>
              <option value="1">हिन्दी</option>
              <option value="2">ಕನ್ನಡ</option>
            </select>
            <ChevronDown size={14} />
          </label>
          <div className="desktop">{button(3, portal)}</div>
          <button
            className="mobile"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="wrap" tabIndex={-1}>
        {page === 0 ? (
          <>
            <section className="hero">
              <div className="copy">
                <small>
                  <Wheat size={17} />
                  {t("Farmer procurement", "किसान खरीद सेवा", "ಕೃಷಿ ಖರೀದಿ ಸೇವೆ")}
                </small>
                <h1>
                  {t("Less waiting.", "कम इंतज़ार।", "ಕಡಿಮೆ ಕಾಯುವಿಕೆ.")}
                  <br />
                  <em>{t("More farming.", "ज़्यादा खेती।", "ಹೆಚ್ಚು ಕೃಷಿ.")}</em>
                </h1>
                <p>
                  {t(
                    "Plan your visit, follow your queue and track payments at your procurement centre.",
                    "केंद्र पर जाने का समय तय करें, कतार और भुगतान की जानकारी पाएँ।",
                    "ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ಯೋಜಿಸಿ, ಸರದಿ ಮತ್ತು ಪಾವತಿ ಪರಿಶೀಲಿಸಿ.",
                  )}
                </p>
                <div className="actions">
                  {button(3, t("Get started", "शुरू करें", "ಪ್ರಾರಂಭಿಸಿ"))}
                  <a className="outline" href="#centres">
                    <MapPin size={18} />
                    {find}
                  </a>
                </div>
              </div>
              <img src="/fields.svg" alt="" />
            </section>
            <h2>
              {t("Choose your workspace", "अपनी भूमिका चुनें", "ನಿಮ್ಮ ಪಾತ್ರ ಆಯ್ಕೆಮಾಡಿ")}
            </h2>
            <div className="grid3">
              {roles.map((Icon, i) => (
                <a className="card role" key={i} href={"#" + routes[3 + i]}>
                  <span className="icon">
                    <Icon />
                  </span>
                  <ArrowUpRight className="corner" size={21} />
                  <h3>{names[3 + i]}</h3>
                  <p>{info[i]}</p>
                </a>
              ))}
            </div>
          </>
        ) : page === 1 ? (
          <>
            <h2>{find}</h2>
            <label className="search">
              <Search />
              <input
                type="search"
                aria-label={find}
                value={search}
                onChange={(e) => filter(e.target.value)}
                placeholder={t(
                  "Search by centre, district or state",
                  "केंद्र, ज़िला या राज्य खोजें",
                  "ಕೇಂದ್ರ, ಜಿಲ್ಲೆ ಅಥವಾ ರಾಜ್ಯ ಹುಡುಕಿ",
                )}
              />
            </label>
            <div role="status">
              {status === "loading" ? (
                t("Loading…", "लोड हो रहा है…", "ಲೋಡ್ ಆಗುತ್ತಿದೆ…")
              ) : status === "error" ? (
                <p>
                  {t(
                    "Directory unavailable.",
                    "सूची उपलब्ध नहीं है।",
                    "ಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ.",
                  )}{" "}
                  <button onClick={load}>
                    {t("Retry", "पुनः प्रयास", "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ")}
                  </button>
                </p>
              ) : !matches.length ? (
                t("No centres found", "कोई केंद्र नहीं मिला", "ಕೇಂದ್ರಗಳಿಲ್ಲ")
              ) : null}
            </div>
            {status === "ok" && (
              <div className="grid3">
                {matches.map((c) => (
                  <a
                    key={c.id}
                    className="card role"
                    href="#farmer"
                    onClick={() => {
                      choose(c.district);
                      advance(0);
                    }}
                  >
                    <MapPin />
                    <h3>{c.name}</h3>
                    <p>
                      {c.district}, {c.state}
                    </p>
                    <strong>
                      {t("Preview visit", "यात्रा का डेमो", "ಭೇಟಿಯ ಡೆಮೊ")} →
                    </strong>
                  </a>
                ))}
              </div>
            )}
          </>
        ) : page === 2 ? (
          <>
            <h2>{names[2]}</h2>
            <div className="grid3">
              {tabs.map((name, i) => (
                <article className="card" key={i}>
                  <small>0{i + 1}</small>
                  <h3>{name}</h3>
                  <p>{steps[i]}</p>
                </article>
              ))}
            </div>
            <div className="actions">{button(1, find)}</div>
          </>
        ) : (
          <>
            <nav className="tabs">{links(3)}</nav>
            <Account
              key={page}
              role={routes[page]}
              label={names[page]}
              lang={lang}
              t={t}
            >
              <h2>{page === 3 ? portal : names[page]}</h2>
              <small>{demo}</small>
              {page !== 5 && (
                <div className="place">
                  <MapPin size={18} />
                  {locationName} · Karnataka <a href="#centres">{find}</a>
                </div>
              )}
              <div className="grid3">
                {[CalendarDays, Clock3, Wallet].map((I, i) => {
                  const Icon = page === 3 ? I : [Ticket, Users, Warehouse][i];
                  const labels =
                    page === 3
                      ? tabs
                      : page === 4
                        ? [served, waiting, capacity]
                        : [names[1], farmers, capacity];
                  const values =
                    page === 3
                      ? ["09:00 – 10:00", token(3), t("Pending", "लंबित", "ಬಾಕಿ")]
                      : page === 4
                        ? [token(step), 3 - step, 60]
                        : [2, 74, 120];
                  const content = (
                    <>
                      <Icon />
                      <p>{labels[i]}</p>
                      <h3>{values[i]}</h3>
                    </>
                  );
                  return page === 3 ? (
                    <button
                      key={i}
                      aria-pressed={sub === i}
                      className="card"
                      onClick={() => select(i)}
                    >
                      {content}
                    </button>
                  ) : (
                    <article key={i} className="card">
                      {content}
                    </article>
                  );
                })}
              </div>
              <section className="card detail" aria-live="polite">
                {page === 3 ? (
                  <>
                    <h3>{tabs[sub]}</h3>
                    <p>
                      {
                        [
                          t(
                            "Tomorrow · Paddy · 500 kg",
                            "कल · धान · 500 किलो",
                            "ನಾಳೆ · ಭತ್ತ · 500 ಕೆಜಿ",
                          ),
                          served +
                            " · " +
                            token(step) +
                            " · " +
                            t("Farmers ahead", "आगे किसान", "ಮುಂದಿರುವ ರೈತರು") +
                            " " +
                            Math.max(0, 2 - step),
                          t(
                            "Payment details appear after crop acceptance.",
                            "फसल स्वीकृति के बाद भुगतान दिखेगा।",
                            "ಬೆಳೆ ಸ್ವೀಕಾರದ ನಂತರ ಪಾವತಿ ವಿವರ ಕಾಣುತ್ತದೆ.",
                          ),
                        ][sub]
                      }
                    </p>
                    {sub < 2 && (
                      <button className="btn" onClick={() => select(sub + 1)}>
                        {tabs[sub + 1]} <ArrowRight size={16} />
                      </button>
                    )}
                  </>
                ) : page === 4 ? (
                  <>
                    <h3>{queue}</h3>
                    {Array.from({ length: 4 - step }, (_, i) => (
                      <div className="row" key={i}>
                        {token(step + i)}
                        <span>{i ? waiting : served}</span>
                      </div>
                    ))}
                    <button
                      className="btn"
                      onClick={() => advance(step === 3 ? 0 : step + 1)}
                    >
                      {step === 3 ? reset : next}
                    </button>
                  </>
                ) : (
                  <>
                    <h3>{capacity}</h3>
                    {["Mandya", "Mysuru"].map((n, i) => (
                      <div key={n}>
                        <div className="row">
                          {n}
                          <b>{i ? 42 : 32} / 60</b>
                        </div>
                        <progress max="60" value={i ? 42 : 32} aria-label={n} />
                      </div>
                    ))}
                  </>
                )}
              </section>
            </Account>
          </>
        )}
      </main>
      <footer className="wrap">
        <b>KisanQ</b>
        <a href="#guide">{names[2]}</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
