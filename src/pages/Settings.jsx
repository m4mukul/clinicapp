import { useState } from "react"
import { Button, Field, StaffFrame, inputClass } from "../components/ui"
import { opdName, sessionTitle, useI18n } from "../lib/i18n"
import { useClinic } from "../lib/store"
import { parseMinutes } from "../lib/time"

export default function Settings() {
  const { clinic, doctors, updateSettings, addDoctor, toggleDoctor, resetDemo } = useClinic()
  const { t, lang } = useI18n()
  const clinicKey = `${clinic.name}|${clinic.tokenLimit}|${JSON.stringify(clinic.sessions)}`
  const [name, setName] = useState(clinic.name)
  const [limit, setLimit] = useState(String(clinic.tokenLimit))
  const [sessions, setSessions] = useState(clinic.sessions)
  const [seenKey, setSeenKey] = useState(clinicKey)
  const [doctorName, setDoctorName] = useState("")
  const [opd, setOpd] = useState("")
  const [timeError, setTimeError] = useState("")

  if (seenKey !== clinicKey) {
    setSeenKey(clinicKey)
    setName(clinic.name)
    setLimit(String(clinic.tokenLimit))
    setSessions(clinic.sessions)
  }

  function saveLimit() {
    const n = Number(limit)
    if (!Number.isFinite(n) || n < 1) {
      setLimit(String(clinic.tokenLimit))
      return
    }
    updateSettings({ tokenLimit: Math.round(n) })
  }

  function saveSessions(next) {
    const bad = next.some((s) => parseMinutes(s.start) >= parseMinutes(s.end))
    setSessions(next)
    if (bad) {
      setTimeError("time")
      return
    }
    setTimeError("")
    updateSettings({ sessions: next })
  }

  return (
    <StaffFrame>
      <h1 className="font-display text-4xl tracking-tight">{t("settings.title")}</h1>
      <p className="mt-1 text-sm text-ink/60">{t("settings.sub")}</p>

      <div className="mt-6 space-y-3">
        <section className="rounded-[28px] border border-line bg-card px-4 py-4">
          <Field label={t("settings.clinic")}>
            <input
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => {
                const next = name.trim()
                if (next) updateSettings({ name: next })
                else setName(clinic.name)
              }}
            />
          </Field>
        </section>

        <section className="flex items-center justify-between gap-4 rounded-[28px] border border-line bg-card px-4 py-4">
          <div>
            <p className="font-semibold">{t("settings.online")}</p>
            <p className="text-sm text-ink/55">{t("settings.onlineHint")}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={clinic.onlineTokens}
            onClick={() => updateSettings({ onlineTokens: !clinic.onlineTokens })}
            className={`relative h-7 w-12 shrink-0 rounded-full ${clinic.onlineTokens ? "bg-teal" : "bg-ink/20"}`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition ${
                clinic.onlineTokens ? "left-5" : "left-0.5"
              }`}
            />
          </button>
        </section>

        <section className="rounded-[28px] border border-line bg-card px-4 py-4">
          <Field label={t("settings.limit")}>
            <input
              className={inputClass}
              inputMode="numeric"
              value={limit}
              onChange={(e) => setLimit(e.target.value.replace(/\D/g, "").slice(0, 3))}
              onBlur={saveLimit}
            />
          </Field>
        </section>

        <section className="rounded-[28px] border border-line bg-card px-4 py-4">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">{t("settings.timing")}</p>
          <div className="mt-3 space-y-3">
            {sessions.map((session, index) => (
              <div key={session.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
                <input
                  className={inputClass}
                  value={session.label}
                  placeholder={sessionTitle(session, lang)}
                  aria-label={t("settings.sessionPh")}
                  onChange={(e) => {
                    const next = sessions.map((s, i) => (i === index ? { ...s, label: e.target.value } : s))
                    saveSessions(next)
                  }}
                />
                <input
                  type="time"
                  className="rounded-2xl border border-line bg-paper px-3 py-3"
                  value={session.start}
                  aria-label={`${sessionTitle(session, lang)} start`}
                  onChange={(e) => {
                    const next = sessions.map((s, i) => (i === index ? { ...s, start: e.target.value } : s))
                    saveSessions(next)
                  }}
                />
                <input
                  type="time"
                  className="rounded-2xl border border-line bg-paper px-3 py-3"
                  value={session.end}
                  aria-label={`${sessionTitle(session, lang)} end`}
                  onChange={(e) => {
                    const next = sessions.map((s, i) => (i === index ? { ...s, end: e.target.value } : s))
                    saveSessions(next)
                  }}
                />
              </div>
            ))}
          </div>
          {timeError ? <p className="mt-2 text-sm text-rose">{t(`error.${timeError}`)}</p> : null}
        </section>

        <section className="rounded-[28px] border border-line bg-card px-4 py-4">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">{t("settings.doctors")}</p>
          <ul className="mt-3 divide-y divide-line">
            {doctors.map((doctor) => (
              <li key={doctor.id} className="flex items-center justify-between gap-3 py-3">
                <span className={doctor.active ? "" : "opacity-45"}>
                  <span className="block font-semibold">{doctor.name}</span>
                  <span className="text-sm text-ink/55">{opdName(doctor.opd, lang)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => toggleDoctor(doctor.id)}
                  className="text-sm font-semibold text-teal"
                >
                  {doctor.active ? t("settings.remove") : t("settings.restore")}
                </button>
              </li>
            ))}
          </ul>
          <form
            className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
            onSubmit={(event) => {
              event.preventDefault()
              addDoctor(doctorName, opd)
              setDoctorName("")
              setOpd("")
            }}
          >
            <input
              className={inputClass}
              placeholder={t("settings.doctorPh")}
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
            />
            <input
              className={inputClass}
              placeholder={t("settings.opdPh")}
              value={opd}
              onChange={(e) => setOpd(e.target.value)}
            />
            <Button type="submit" className="px-4">
              {t("settings.add")}
            </Button>
          </form>
        </section>

        <button
          type="button"
          className="px-1 py-2 text-sm text-ink/45"
          onClick={() => {
            if (window.confirm(t("settings.resetAsk"))) resetDemo()
          }}
        >
          {t("settings.reset")}
        </button>
      </div>
    </StaffFrame>
  )
}
