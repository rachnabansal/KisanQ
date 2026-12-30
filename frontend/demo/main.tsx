import { Scenario } from "./Scenario";
import { Inbox } from "../src/Inbox";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import "@fontsource-variable/manrope";
import "../src/index.css";
import { Ledger, type Role } from "../src/Ledger";
import { reviewerData } from "./fixtures";
import "./review.css";
const sql = import.meta.env.SQL_PREVIEW === true;
function Preview() {
  const [simulate] = useState(() => reviewerData());
  const rpc = async (action: string, args: Record<string, unknown>) =>
    sql
      ? (
          await fetch("/demo-rpc", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role, action, args }),
          })
        ).json()
      : simulate(role, action, args);
  const [role, change] = useState<Role>(sql ? "operator" : "farmer");
  return (
    <>
      <header>
        <div className="wrap bar">
          <a href={sql ? "/demo/" : "/"} className="brand">
            <img src="/mark.svg" alt="" width="39" />
            KisanQ
          </a>
          <small>{sql ? "Local demo" : "Reviewer demo"}</small>
          {!sql && (
            <button className="outline reset" onClick={() => location.reload()}>
              Reset demo
            </button>
          )}
        </div>
      </header>
      <main className="wrap reviewer">
        <nav aria-label="Demo role" className="tabs">
          {(["operator", "farmer", "admin"] as const).map((r) => (
            <button
              key={r}
              aria-pressed={role === r}
              className={role === r ? "btn" : "outline"}
              onClick={() => change(r)}
            >
              {r[0].toUpperCase() + r.slice(1)}
            </button>
          ))}
        </nav>
        <p className="sample">
          Synthetic records · No SMS or money transfers ·{" "}
          {sql
            ? "Changes last until server restart"
            : "Changes stay in this tab until reload. Use fictional values only."}
        </p>
        <div className="tour">
          <Scenario role={role} />
        </div>
        {role === "farmer" && <Inbox t={(en) => en} demo rpc={rpc} />}
        <Ledger key={role} role={role} t={(en) => en} rpc={rpc} />
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Preview />);
