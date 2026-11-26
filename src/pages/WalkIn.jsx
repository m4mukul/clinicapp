import { useState } from "react"
import { Link } from "react-router-dom"
import { Button, Field, StaffFrame, Ticket, inputClass } from "../components/ui"
import { opdName, sessionTitle, useI18n, whatsAppUrl } from "../lib/i18n"
import { useClinic } from "../lib/store"
import { dateKey, defaultSessionId, phoneInput } from "../lib/time"

export default function WalkIn() {
  const { clinic, doctors, tokens, patients, walkIn } = useClinic()
  const { t, lang } = useI18n()
  const today = dateKey()
  const activeDoctors = doctors.filter((d) => d.active)
  const [doctorId, setDoctorId] = useState(activeDoctors[0]?.id || "")
  const [sessionId, setSessionId] = useState(defaultSessionId(clinic.sessions, today))
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [error, setError] = useState("")
  const [madeId, setMadeId] = useState("")

  const token = tokens.find((t) => t.id === madeId)
  const known = patients.find((p) => p.phone === phone)

  function submit(event) {
    event.preventDefault()
    const result = walkIn({
      doctorId,
      date: today,
      sessionId,
      name: known?.name || name,
      phone,
    })
    if (!result.ok) {
      setError(result.error)
      return
    }
    setMadeId(result.id)
    setName("")
    setPhone("")
    setError("")
  }

  return (
    <StaffFrame>
      <h1 className="font-display text-4xl tracking-tight">{t("walkin.title")}</h1>
      <p className="mt-1 text-sm text-ink/60">{t("walkin.sub")}</p>

      {token ? (
        <div className="mx-auto mt-5 max-w-md">
          <Ticket
            token={token}
            doctor={doctors.find((d) => d.id === token.doctorId)}
            session={clinic.sessions.find((s) => s.id === token.sessionId)}
            when={t("walkin.slip")}
          />
          <div className="no-print mt-3 flex gap-2">
            <Button type="button" className="flex-1" onClick={() => window.print()}>
              {t("walkin.print")}
            </Button>
            <Button type="button" tone="ghost" className="flex-1" onClick={() => setMadeId("")}>
              {t("walkin.another")}
            </Button>
          </div>
          <button
            type="button"
            className="no-print mt-3 w-full text-sm font-semibold text-teal"
            onClick={() => {
              const doctor = doctors.find((d) => d.id === token.doctorId)
              const text = t("wa.confirm", {
                clinic: clinic.name,
                n: token.number,
                opd: opdName(doctor?.opd, lang),
                time: t("walkin.slip"),
              })
              window.open(whatsAppUrl(token.phone, text), "_blank", "noopener")
            }}
          >
            {t("walkin.whatsapp")}
          </button>
          <Link to="/reception" className="no-print mt-3 block text-center text-sm font-semibold text-teal">
            {t("walkin.list")}
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mx-auto mt-6 max-w-md space-y-4">
          <Field label={t("walkin.doctor")}>
            <select
              className={inputClass}
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
            >
              {activeDoctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {opdName(doctor.opd, lang)} · {doctor.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("walkin.session")}>
            <select
              className={inputClass}
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
            >
              {clinic.sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {sessionTitle(session, lang)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("walkin.name")} hint={known ? t("walkin.known", { name: known.name }) : ""}>
            <input
              className={inputClass}
              value={known ? known.name : name}
              readOnly={Boolean(known)}
              placeholder={t("walkin.namePh")}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label={t("walkin.phone")}>
            <input
              className={inputClass}
              inputMode="numeric"
              value={phone}
              placeholder={t("walkin.phonePh")}
              onChange={(e) => setPhone(phoneInput(e.target.value))}
            />
          </Field>
          {error ? <p className="text-sm text-rose">{t(`error.${error}`)}</p> : null}
          <Button type="submit" className="w-full">
            {t("walkin.submit")}
          </Button>
        </form>
      )}
    </StaffFrame>
  )
}
