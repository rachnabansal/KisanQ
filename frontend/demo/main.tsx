import { Scenario } from "./Scenario";
import { Inbox } from "../src/Inbox";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import "@fontsource-variable/manrope";
import "../src/index.css";
import { Ledger, type Role } from "../src/Ledger";
function Preview() {
  const [role, change] = useState<Role>("operator");
  return (
    <>
      <header>
        <div className="wrap bar">
          <a href="/demo/" className="brand">
            <img src="/mark.svg" alt="" width="39" />
            KisanQ
          </a>
          <small>Local demo</small>
        </div>
      </header>
      <main className="wrap">
        <nav className="tabs">
          {(["operator", "farmer", "admin"] as const).map((r) => (
            <button
              key={r}
              className={role === r ? "btn" : "outline"}
              onClick={() => change(r)}
            >
              {r[0].toUpperCase() + r.slice(1)}
            </button>
          ))}
        </nav>
        <p className="sample">
          Synthetic records · No SMS or money transfers · Changes last until
          server restart
        </p>
        <Scenario role={role} />
        {role === "farmer" && (
          <Inbox
            t={(en) => en}
            demo
            rpc={async (action, args) =>
              (
                await fetch("/demo-rpc", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ role, action, args }),
                })
              ).json()
            }
          />
        )}{" "}
        <Ledger
          key={role}
          role={role}
          t={(en) => en}
          rpc={async (action, args) => {
            const response = await fetch("/demo-rpc", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ role, action, args }),
            });
            return response.json();
          }}
        />
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Preview />);
