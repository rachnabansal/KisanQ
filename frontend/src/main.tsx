import { useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import { RefreshCw } from "lucide-react"
import "./index.css"

function App() {
  const [status, setStatus] = useState("Checking API…")
  const [directory, setDirectory] = useState("")

  async function checkApi() {
    setStatus("Checking API…")
    setDirectory("")
    try {
      const res = await fetch("/api/v1/health", { signal: AbortSignal.timeout(5000) })
      const data = await res.json()
      if (!res.ok || data.service !== "kisanq" || data.status !== "ok") throw Error()
      setStatus("API connected")
    } catch {
      setStatus("API unavailable")
      return
    }
    try {
      const res = await fetch("/api/v1/centres", { signal: AbortSignal.timeout(8000) })
      if (res.status === 503) return setDirectory("Supabase setup pending")
      if (!res.ok) throw Error()
      const rows: { name: string }[] = await res.json()
      setDirectory(rows.length ? rows.map(row => row.name).join(" · ") : "Connected. No active centres yet.")
    } catch {
      setDirectory("Could not load procurement centres")
    }
  }

  useEffect(() => { void checkApi() }, [])

  return (
    <main className="grid min-h-dvh place-items-center bg-[#f6f7ef] p-6 text-[#154533]">
      <section className="w-full max-w-lg">
        <div className="flex items-center gap-3 text-3xl font-bold tracking-tight">
          <img src="/mark.svg" width="48" alt="" /> KisanQ
        </div>
        <h1 className="mt-10 text-5xl font-semibold tracking-tight">Farmer procurement</h1>
        <p className="mt-4 text-lg">Development preview for slot booking, live queues and payment tracking.</p>
        <div className="mt-8 flex items-center justify-between border-t border-green-900/20 pt-5">
          <span role="status">{status}</span>
          <button className="flex cursor-pointer items-center gap-2 rounded-full bg-[#154533] px-4 py-2 text-white" onClick={checkApi} disabled={status === "Checking API…"}>
            <RefreshCw size={16} /> Check again
          </button>
        </div>
        <p className="mt-4 text-sm" aria-live="polite">{directory}</p>
      </section>
    </main>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
