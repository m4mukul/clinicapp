import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button, Field, PatientFrame, inputClass } from "../components/ui"
import { opdName, sessionTitle, shareLink, useI18n } from "../lib/i18n"
import { useClinic } from "../lib/store"
import { addDays, dateKey, defaultSessionId, formatHHMM, phoneInput, sessionPhase } from "../lib/time"

export default function Book() {
  const { clinic, doctors, tokens, bookToken } = useClinic()
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const today = dateKey()
  const tomorrow = addDays(today, 1)
  const activeDoctors = doctors.filter((d) => d.active)

  const [doctorId, setDoctorId] = useState(activeDoctors[0]?.id || "")
  const [day, setDay] = useState(today)
  const [sessionId, setSessionId] = useState(defaultSessionId(clinic.sessions, today))
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [error, setError] = useState("")
  const [existingId, setExistingId] = useState("")
  const [copied, setCopied] = useState(false)

  const used = tokens.filter((item) => item.date === day && item.status !== "cancelled").length
  const left = clinic.tokenLimit - used
  const known = useMemo(() => tokens.find((item) => item.phone === phone)?.name, [tokens, phone])

  function chooseDay(next) {
    setDay(next)
    setSessionId(defaultSessionId(clinic.sessions, next))
    setError("")
  }

  function submit(event) {
    event.preventDefault()
    const result = bookToken({ doctorId, date: day, sessionId, name, phone })
    if (!result.ok) {
      setError(result.error)
      setExistingId(result.tokenId || "")
      return
    }
    sessionStorage.setItem("clinic-my-token", result.id)
    navigate(`/token/${result.id}`)
  }

  async function share() {
    const url = window.location.href
    const result = await shareLink(t("share.text", { clinic: clinic.name, url }), url)
    if (result === "copied") {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!clinic.onlineTokens) {
    return (
      <PatientFrame>
        <h1 className="font-display text-4xl tracking-tight">{t("book.closedTitle")}</h1>
        <p className="mt-3 text-ink/70">{t("book.closedBody")}</p>
        <Link to="/" className="mt-8 inline-block font-semibold text-teal">
          {t("book.back")}
        </Link>
      </PatientFrame>
    )
  }

  return (
    <PatientFrame>
      <h1 className="font-display text-4xl tracking-tight">{t("book.title")}</h1>
      <p className="mt-2 text-sm text-ink/60">{t("book.left", { left, limit: clinic.tokenLimit })}</p>

      <form onSubmit={submit} className="mt-6 space-y-5">
        <Field label={t("book.doctor")}>
          <div className="grid gap-2">
            {activeDoctors.map((doctor) => (
              <button
                key={doctor.id}
                type="button"
                onClick={() => setDoctorId(doctor.id)}
                className={`rounded-2xl border px-4 py-3 text-left ${
                  doctorId === doctor.id ? "border-teal bg-mint" : "border-line bg-card"
                }`}
              >
                <span className="block font-semibold">{opdName(doctor.opd, lang)}</span>
                <span className="text-sm text-ink/60">{doctor.name}</span>
              </button>
            ))}
          </div>
        </Field>

        <Field label={t("book.day")}>
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-sand p-1">
            {[
              [today, t("day.today")],
              [tomorrow, t("day.tomorrow")],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => chooseDay(value)}
                className={`rounded-xl py-2.5 text-sm font-semibold ${
                  day === value ? "bg-card text-ink shadow-sm" : "text-ink/60"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Field>

        <Field label={t("book.session")}>
          <div className="grid gap-2">
            {clinic.sessions.map((session) => {
              const phase = sessionPhase(session, day)
              const disabled = phase === "over"
              return (
                <button
                  key={session.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSessionId(session.id)}
                  className={`rounded-2xl border px-4 py-3 text-left disabled:opacity-40 ${
                    sessionId === session.id ? "border-teal bg-mint" : "border-line bg-card"
                  }`}
                >
                  <span className="font-semibold">{sessionTitle(session, lang)}</span>
                  <span className="mt-0.5 block text-sm text-ink/60">
                    {formatHHMM(session.start)} – {formatHHMM(session.end)}
                    {phase === "over" ? ` · ${t("book.over")}` : phase === "live" ? ` · ${t("book.liveNow")}` : ""}
                  </span>
                </button>
              )
            })}
          </div>
        </Field>

        <Field label={t("book.name")}>
          <input
            className={inputClass}
            value={name}
            autoComplete="name"
            placeholder={t("book.namePh")}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field
          label={t("book.phone")}
          hint={known && phone.length === 10 ? t("book.known", { name: known }) : t("book.phoneHint")}
        >
          <input
            className={inputClass}
            inputMode="numeric"
            autoComplete="tel"
            placeholder={t("book.phonePh")}
            value={phone}
            onChange={(e) => setPhone(phoneInput(e.target.value))}
          />
        </Field>

        {left <= 0 ? <p className="text-sm text-rose">{t("book.full")}</p> : null}
        {error ? (
          <p className="text-sm text-rose">
            {t(`error.${error}`)}{" "}
            {existingId ? (
              <Link to={`/token/${existingId}`} className="font-semibold underline">
                {t("book.seeToken")}
              </Link>
            ) : null}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={left <= 0 || !doctorId || !sessionId}>
          {t("book.submit")}
        </Button>
      </form>
      <button type="button" onClick={share} className="mt-4 text-sm font-semibold text-teal">
        {copied ? t("home.copied") : t("book.share")}
      </button>
    </PatientFrame>
  )
}
