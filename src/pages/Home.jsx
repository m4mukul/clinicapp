import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { PatientFrame } from "../components/ui"
import { opdName, shareLink, useI18n } from "../lib/i18n"
import { latestTokenForPhone, nowServing } from "../lib/queue"
import { useClinic } from "../lib/store"
import { dateKey, phoneInput } from "../lib/time"

export default function Home() {
  const { clinic, doctors, tokens } = useClinic()
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const today = dateKey()
  const serving = doctors
    .filter((d) => d.active)
    .map((d) => ({ doctor: d, token: nowServing(tokens, d.id, today) }))
    .filter((row) => row.token)

  const savedId = sessionStorage.getItem("clinic-my-token")
  const saved = tokens.find((t) => t.id === savedId && t.status !== "cancelled")

  const [openLookup, setOpenLookup] = useState(false)
  const [phone, setPhone] = useState("")
  const [miss, setMiss] = useState(false)
  const [copied, setCopied] = useState(false)

  function lookup(event) {
    event.preventDefault()
    const found = latestTokenForPhone(tokens, phoneInput(phone))
    if (!found) {
      setMiss(true)
      return
    }
    sessionStorage.setItem("clinic-my-token", found.id)
    navigate(`/queue/${found.id}`)
  }

  async function share() {
    const url = `${window.location.origin}/book`
    const result = await shareLink(t("share.text", { clinic: clinic.name, url }), url)
    if (result === "copied") {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <PatientFrame brand={false}>
      <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">{t("home.kicker")}</p>
      <h1 className="mt-2 font-display text-5xl leading-[0.95] tracking-tight text-ink">{clinic.name}</h1>
      <p className="mt-3 max-w-xs text-base leading-relaxed text-ink/70">{t("home.lead")}</p>

      {serving.length ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {serving.map(({ doctor, token }) => (
            <Link
              key={doctor.id}
              to="/tv"
              className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-sm font-medium text-teal"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-teal" />
              {opdName(doctor.opd, lang)} · #{token.number}
            </Link>
          ))}
        </div>
      ) : null}

      <Link
        to="/book"
        className="mt-8 block rounded-[28px] border border-line bg-card px-6 py-7 shadow-[0_24px_60px_-36px_rgba(23,32,51,0.5)]"
      >
        <p className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">{t("home.todayNumber")}</p>
        <p className="mt-2 font-display text-4xl tracking-tight">{t("home.bookTitle")}</p>
        <p className="mt-2 text-sm text-ink/60">{t("home.bookSub")}</p>
        <span className="mt-5 inline-flex rounded-2xl bg-teal px-5 py-3 text-sm font-semibold text-white">
          {t("home.bookCta")}
        </span>
      </Link>

      {saved ? (
        <Link
          to={`/queue/${saved.id}`}
          className="mt-3 flex items-center justify-between rounded-2xl border border-line bg-card px-4 py-3"
        >
          <span>
            <span className="block text-xs text-gold">{t("home.myToken")}</span>
            <span className="font-display text-2xl">#{saved.number}</span>
          </span>
          <span className="text-sm font-semibold text-teal">{t("home.live")}</span>
        </Link>
      ) : null}

      <button
        type="button"
        onClick={() => setOpenLookup((v) => !v)}
        className="mt-5 text-left text-sm font-semibold text-ink/70"
      >
        {t("home.haveToken")}
      </button>
      {openLookup ? (
        <form onSubmit={lookup} className="mt-3 flex gap-2">
          <input
            inputMode="numeric"
            autoComplete="tel"
            placeholder={t("home.phonePh")}
            value={phone}
            onChange={(e) => {
              setPhone(phoneInput(e.target.value))
              setMiss(false)
            }}
            className="w-full rounded-2xl border border-line bg-card px-4 py-3 outline-none ring-teal/30 focus:ring-2"
          />
          <button type="submit" className="rounded-2xl bg-ink px-4 text-sm font-semibold text-paper">
            {t("home.look")}
          </button>
        </form>
      ) : null}
      {miss ? <p className="mt-2 text-sm text-rose">{t("home.noToken")}</p> : null}

      <button type="button" onClick={share} className="mt-4 text-left text-sm font-semibold text-teal">
        {copied ? t("home.copied") : t("home.share")}
      </button>

      <div className="mt-8 grid grid-cols-2 gap-3">
        <Link to="/login" className="rounded-2xl border border-line bg-card px-4 py-4 text-sm font-semibold">
          {t("home.staff")}
          <span className="mt-1 block text-xs font-normal text-ink/55">{t("home.staffSub")}</span>
        </Link>
        <Link to="/tv" className="rounded-2xl border border-line bg-card px-4 py-4 text-sm font-semibold">
          {t("home.tv")}
          <span className="mt-1 block text-xs font-normal text-ink/55">{t("home.tvSub")}</span>
        </Link>
      </div>
      <p className="mt-10 text-center text-xs tracking-wide text-ink/40">{t("home.footer")}</p>
    </PatientFrame>
  )
}
