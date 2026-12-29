import { useState, useEffect, type ReactNode } from "react";
import { ShieldCheck, LogOut, UserRound, Smartphone } from "lucide-react";
import { supabase as db } from "./lib/supabase";

type T = (en: string, hi: string, kn: string) => string;
type Profile = {
  role: string;
  full_name: string;
  village: string | null;
  language: string;
};
type Props = {
  t: T;
  role: string;
  label: string;
  lang: number;
  children: ReactNode;
};
const languages = ["en", "hi", "kn"];

function Login({ t, role, label }: Omit<Props, "children" | "lang">) {
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, fail] = useState("");
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (wait > 0) {
      const id = setTimeout(() => setWait(wait - 1), 1000);
      return () => clearTimeout(id);
    }
  }, [wait]);
  const send = async (verify: boolean) => {
    if (!db || busy || (!verify && wait)) return;
    setBusy(true);
    fail("");
    const number = "+91" + phone;
    try {
      const { error } = verify
        ? await db.auth.verifyOtp({ phone: number, token: code, type: "sms" })
        : await db.auth.signInWithOtp({
            phone: number,
            options: { shouldCreateUser: role === "farmer" },
          });
      if (error) {
        if (error.status === 429) {
          setWait(60);
          fail(
            t(
              "Please wait before trying again.",
              "फिर प्रयास करने से पहले प्रतीक्षा करें।",
              "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲು ಕಾಯಿರಿ.",
            ),
          );
        } else if (
          error.code === "phone_provider_disabled" ||
          error.code === "provider_disabled" ||
          error.message.includes("phone provider")
        )
          fail(
            t(
              "Phone sign-in is not enabled yet.",
              "फ़ोन लॉगिन अभी चालू नहीं है।",
              "ಫೋನ್ ಲಾಗಿನ್ ಇನ್ನೂ ಸಕ್ರಿಯವಾಗಿಲ್ಲ.",
            ),
          );
        else if (verify) {
          setCode("");
          fail(
            t(
              "Invalid or expired code. Please try again.",
              "कोड गलत या समाप्त है। फिर कोशिश करें।",
              "ಕೋಡ್ ತಪ್ಪಾಗಿದೆ ಅಥವಾ ಅವಧಿ ಮುಗಿದಿದೆ.",
            ),
          );
        } else
          fail(
            t(
              "Could not send a code. Check your number or contact support.",
              "कोड नहीं भेजा गया। नंबर जाँचें।",
              "ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿಲ್ಲ. ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ.",
            ),
          );
      } else if (!verify) {
        setSent(true);
        setCode("");
        setWait(60);
      }
    } catch {
      fail(t("Check your connection.", "इंटरनेट जाँचें।", "ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ."));
    } finally {
      setBusy(false);
    }
  };
  const resend = t("Resend code", "फिर भेजें", "ಮತ್ತೆ ಕಳುಹಿಸಿ");
  return (
    <form
      className="auth card"
      onSubmit={(e) => {
        e.preventDefault();
        void send(sent);
      }}
    >
      <small>
        {sent ? <ShieldCheck /> : <Smartphone />}
        {label}
      </small>
      <h2>
        {sent
          ? t("Verify your number", "नंबर सत्यापित करें", "ಸಂಖ್ಯೆ ದೃಢೀಕರಿಸಿ")
          : t("Sign in to KisanQ", "KisanQ में लॉग इन करें", "KisanQ ಗೆ ಲಾಗಿನ್ ಮಾಡಿ")}
      </h2>
      {sent ? (
        <>
          <p>
            {t(
              "Enter the code sent to",
              "इस नंबर पर भेजा कोड डालें",
              "ಈ ಸಂಖ್ಯೆಗೆ ಬಂದ ಕೋಡ್ ನಮೂದಿಸಿ",
            )}{" "}
            +91 ••••••{phone.slice(-4)}
          </p>
          <label>
            {t("Verification code", "सत्यापन कोड", "ಪರಿಶೀಲನಾ ಕೋಡ್")}
            <input
              autoFocus
              required
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6,10}"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </label>
        </>
      ) : (
        <>
          <p>
            {role === "farmer"
              ? t(
                  "Use your mobile number to sign in or register as a farmer.",
                  "लॉग इन या किसान पंजीकरण के लिए मोबाइल नंबर डालें।",
                  "ಲಾಗಿನ್ ಅಥವಾ ರೈತ ನೋಂದಣಿಗೆ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನೀಡಿ.",
                )
              : t(
                  "Use your registered staff number.",
                  "पंजीकृत कर्मचारी नंबर डालें।",
                  "ನೋಂದಾಯಿತ ಸಿಬ್ಬಂದಿ ಸಂಖ್ಯೆ ನೀಡಿ.",
                )}
          </p>
          <label>
            {t("Mobile number", "मोबाइल नंबर", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")}
            <span className="phone">
              +91
              <input
                required
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                pattern="[6-9][0-9]{9}"
                placeholder="XXXXX XXXXX"
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value
                      .replace(/\D/g, "")
                      .replace(/^91(?=\d{10}$)/, "")
                      .slice(0, 10),
                  )
                }
              />
            </span>
          </label>
        </>
      )}
      {!db && (
        <p role="alert">
          {t(
            "Sign-in unavailable. Configure Supabase.",
            "लॉगिन उपलब्ध नहीं है।",
            "ಲಾಗಿನ್ ಲಭ್ಯವಿಲ್ಲ.",
          )}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="btn" disabled={!db || busy || (!sent && wait > 0)}>
        {busy
          ? "…"
          : sent
            ? t("Verify code", "कोड जाँचें", "ಕೋಡ್ ಪರಿಶೀಲಿಸಿ")
            : t("Send OTP", "OTP भेजें", "OTP ಕಳುಹಿಸಿ") +
              (wait ? " · " + wait + "s" : "")}
      </button>
      {sent && (
        <div className="row">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setSent(false);
              setCode("");
              fail("");
            }}
          >
            {t("Change number", "नंबर बदलें", "ಸಂಖ್ಯೆ ಬದಲಿಸಿ")}
          </button>
          <button
            type="button"
            disabled={busy || wait > 0}
            onClick={() => void send(false)}
          >
            {resend}
            {wait ? " · " + wait + "s" : ""}
          </button>
        </div>
      )}
    </form>
  );
}

export function Account({ t, role, label, lang, children }: Props) {
  const [uid, user] = useState<string | null>(db ? null : "");
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((_event, session) =>
      user(session?.user.phone_confirmed_at ? session.user.id : ""),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  if (uid === null) return <p role="status">…</p>;
  if (!uid) return <Login t={t} role={role} label={label} />;
  return (
    <Workspace key={uid} uid={uid} role={role} label={label} lang={lang} t={t}>
      {children}
    </Workspace>
  );
}
function Workspace({ uid, t, role, lang, children }: Props & { uid: string }) {
  const [profile, setProfile] = useState<Profile | null>();
  const [edit, editing] = useState(false);
  const [error, fail] = useState(false);
  const [retry, reload] = useState(0);
  const [busy, saving] = useState(false);
  useEffect(() => {
    if (!db || !uid) return;
    let current = true;
    db.from("profiles")
      .select("role,full_name,village,language")
      .eq("id", uid)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!current) return;
        if (error) fail(true);
        else setProfile(data);
      });
    return () => {
      current = false;
    };
  }, [uid, retry]);

  const logout = async () => {
    if (!db) return;
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error) fail(true);
    else location.hash = "home";
  };
  const message = t(
    "Could not complete the request. Try again.",
    "अनुरोध पूरा नहीं हुआ। फिर कोशिश करें।",
    "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  );
  return (
    <>
      <div className="account">
        <a href="#home">KisanQ</a>
        <button onClick={logout}>
          <LogOut size={17} />
          {t("Sign out", "लॉग आउट", "ಲಾಗ್ ಔಟ್")}
        </button>
      </div>
      {error && (
        <p role="alert">
          {message}{" "}
          <button
            onClick={() => {
              fail(false);
              reload(retry + 1);
            }}
          >
            {t("Retry", "पुनः प्रयास", "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ")}
          </button>
        </p>
      )}
      {profile === undefined ? (
        !error && <p role="status">…</p>
      ) : profile && profile.role !== role ? (
        <section className="auth card">
          <h2>{t("Access restricted", "प्रवेश प्रतिबंधित", "ಪ್ರವೇಶ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ")}</h2>
          <a className="btn" href={"#" + profile.role}>
            {t("My workspace", "मेरा कार्यक्षेत्र", "ನನ್ನ ಕಾರ್ಯಕ್ಷೇತ್ರ")}
          </a>
        </section>
      ) : !profile && role !== "farmer" ? (
        <a href="#farmer">
          {t("Register as a farmer", "किसान पंजीकरण", "ರೈತ ನೋಂದಣಿ")}
        </a>
      ) : !profile || edit ? (
        <form
          className="auth card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!db || !uid || busy) return;
            const values = new FormData(e.currentTarget);
            const fields = {
              full_name: String(values.get("full_name")).trim(),
              village: String(values.get("village")).trim(),
              language: languages[lang],
            };
            if (!fields.full_name || !fields.village) return;
            saving(true);
            fail(false);
            const query = db.from("profiles");
            const result = await (
              profile
                ? query.update(fields).eq("id", uid)
                : query.insert({ id: uid, ...fields })
            )
              .select("role,full_name,village,language")
              .single();
            saving(false);
            if (result.error) fail(true);
            else {
              setProfile(result.data);
              editing(false);
            }
          }}
        >
          <small>
            <ShieldCheck />
            {t("Phone verified", "फ़ोन सत्यापित", "ಫೋನ್ ದೃಢೀಕರಿಸಲಾಗಿದೆ")}
          </small>
          <h2>
            {profile
              ? t("Edit profile", "प्रोफ़ाइल बदलें", "ವಿವರ ಬದಲಿಸಿ")
              : t("Farmer registration", "किसान पंजीकरण", "ರೈತ ನೋಂದಣಿ")}
          </h2>
          <label>
            {t("Full name", "पूरा नाम", "ಪೂರ್ಣ ಹೆಸರು")}
            <input
              required
              pattern=".*\S.*"
              autoComplete="name"
              name="full_name"
              maxLength={90}
              defaultValue={profile?.full_name}
            />
          </label>
          <label>
            {t("Village", "गाँव", "ಗ್ರಾಮ")}
            <input
              required
              pattern=".*\S.*"
              name="village"
              maxLength={90}
              defaultValue={profile?.village ?? ""}
            />
          </label>
          <button className="btn" disabled={busy}>
            {t("Save profile", "प्रोफ़ाइल सहेजें", "ಉಳಿಸಿ")}
          </button>
          {profile && (
            <button
              type="button"
              disabled={busy}
              onClick={() => editing(false)}
            >
              {t("Cancel", "रद्द करें", "ರದ್ದುಮಾಡಿ")}
            </button>
          )}
        </form>
      ) : (
        <>
          <div className="account">
            <span>
              <UserRound size={18} />
              {profile.full_name} · {profile.village}
            </span>
            <button onClick={() => editing(true)}>
              {t("Edit profile", "प्रोफ़ाइल बदलें", "ವಿವರ ಬದಲಿಸಿ")}
            </button>
          </div>
          {children}
        </>
      )}
    </>
  );
}
