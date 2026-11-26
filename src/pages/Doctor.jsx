import { useState } from "react"
import { Link } from "react-router-dom"
import { Button, StaffFrame, StatusPill } from "../components/ui"
import { opdName, useI18n } from "../lib/i18n"
import { heldTokens, upcoming } from "../lib/queue"
import { useClinic } from "../lib/store"
import { dateKey, formatPhone, ordinalVisit } from "../lib/time"

export default function Doctor() {
  const { staff, tokens, patients, doctors, nextPatient, holdToken, markNoShow, requeue } = useClinic()
  const { t, lang } = useI18n()
  const today = dateKey()
  const doctorId = staff.doctorId
  const doctor = doctors.find((d) => d.id === doctorId)
  const serving = tokens.find((t) => t.doctorId === doctorId && t.date === today && t.status === "serving")
  const patient = serving ? patients.find((p) => p.id === serving.patientId) : null
  const nextUp = upcoming(tokens, doctorId, today, 3)
  const held = heldTokens(tokens, doctorId, today)
  const [note, setNote] = useState("")
  const [medicine, setMedicine] = useState("")
  const [photo, setPhoto] = useState("")
  const [photoError, setPhotoError] = useState(false)

  function finish() {
    nextPatient(doctorId, { note, medicine, photo })
    setNote("")
    setMedicine("")
    setPhoto("")
    setPhotoError(false)
  }

  function onPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    if (file.size > 180000) {
      setPhotoError(true)
      return
    }
    setPhotoError(false)
    const reader = new FileReader()
    reader.onload = () => setPhoto(String(reader.result || ""))
    reader.readAsDataURL(file)
  }

  const callNext = nextUp[0]

  return (
    <StaffFrame>
      <p className="text-sm font-medium text-gold">{opdName(doctor?.opd, lang) || t("common.opd")}</p>
      <h1 className="font-display text-4xl tracking-tight">{doctor?.name || t("role.doctor")}</h1>

      <section className="mx-auto mt-6 max-w-lg rounded-[28px] bg-ink px-6 py-7 text-paper">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">{t("doctor.now")}</p>
        {serving ? (
          <>
            <p className="token-pop font-display text-7xl leading-none">#{serving.number}</p>
            <p className="mt-3 text-xl font-semibold">{serving.name}</p>
            <p className="text-sm text-paper/70">
              {formatPhone(serving.phone)}
              {patient ? ` · ${ordinalVisit(patient.visits.length, lang)}` : ""}
            </p>
            {patient ? (
              <Link to={`/patient/${patient.id}`} className="mt-3 inline-block text-sm font-semibold text-mint">
                {t("doctor.history")}
              </Link>
            ) : null}
          </>
        ) : (
          <>
            <p className="font-display text-5xl leading-none">{t("doctor.none")}</p>
            <p className="mt-3 text-sm text-paper/70">{callNext ? t("doctor.call") : t("doctor.empty")}</p>
          </>
        )}
      </section>

      <div className="mx-auto mt-4 max-w-lg space-y-3">
        {serving ? (
          <>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder={t("doctor.notePh")}
              className="w-full resize-none rounded-2xl border border-line bg-card px-4 py-3 outline-none ring-teal/30 focus:ring-2"
            />
            <input
              value={medicine}
              onChange={(e) => setMedicine(e.target.value)}
              placeholder={t("doctor.medPh")}
              className="w-full rounded-2xl border border-line bg-card px-4 py-3 outline-none ring-teal/30 focus:ring-2"
            />
            <label className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-3 text-sm">
              <span>{photo ? t("doctor.photo") : t("doctor.photo")}</span>
              <input type="file" accept="image/*" className="text-xs" onChange={onPhoto} />
            </label>
            {photoError ? <p className="text-sm text-rose">{t("error.photo")}</p> : null}
          </>
        ) : null}
        <Button type="button" className="w-full py-4 text-lg" onClick={finish} disabled={!serving && !callNext}>
          {serving
            ? `${t("doctor.next")}${callNext ? ` · #${callNext.number}` : ""}`
            : callNext
              ? `${t("doctor.callNext")} · #${callNext.number}`
              : t("doctor.next")}
        </Button>
        {serving ? (
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" tone="quiet" onClick={() => holdToken(serving.id)}>
              {t("doctor.hold")}
            </Button>
            <Button type="button" tone="quiet" onClick={() => markNoShow(serving.id)}>
              {t("doctor.noshow")}
            </Button>
          </div>
        ) : null}
      </div>

      <section className="mx-auto mt-8 max-w-lg">
        <h2 className="text-sm font-semibold text-gold">{t("doctor.upcoming")}</h2>
        {nextUp.length === 0 ? (
          <p className="mt-2 text-sm text-ink/50">{t("doctor.noneWaiting")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
            {nextUp.map((token) => (
              <li key={token.id} className="flex items-center gap-3 px-4 py-3">
                <span className="font-display text-2xl">#{token.number}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{token.name}</span>
                <StatusPill status={token.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {held.length ? (
        <section className="mx-auto mt-6 max-w-lg">
          <h2 className="text-sm font-semibold text-gold">{t("doctor.holdList")}</h2>
          <ul className="mt-2 space-y-2">
            {held.map((token) => (
              <li
                key={token.id}
                className="flex items-center justify-between rounded-2xl border border-line bg-card px-4 py-3"
              >
                <span>
                  <span className="font-display text-2xl">#{token.number}</span>
                  <span className="ml-2 font-medium">{token.name}</span>
                </span>
                <button type="button" className="text-sm font-semibold text-teal" onClick={() => requeue(token.id)}>
                  {t("doctor.return")}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </StaffFrame>
  )
}
