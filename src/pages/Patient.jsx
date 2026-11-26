import { Link, useParams } from "react-router-dom"
import { StaffFrame } from "../components/ui"
import { localized, opdName, useI18n } from "../lib/i18n"
import { useClinic } from "../lib/store"
import { formatPhone, formatPretty } from "../lib/time"

export default function Patient() {
  const { id } = useParams()
  const { patients, doctors, staff } = useClinic()
  const { t, lang } = useI18n()
  const patient = patients.find((p) => p.id === id)
  const back = staff?.role === "doctor" ? "/doctor" : "/search"

  if (!patient) {
    return (
      <StaffFrame>
        <h1 className="font-display text-4xl">{t("patient.missing")}</h1>
        <Link to={back} className="mt-4 inline-block font-semibold text-teal">
          {t("patient.back")}
        </Link>
      </StaffFrame>
    )
  }

  return (
    <StaffFrame>
      <Link to={back} className="text-sm font-semibold text-teal">
        {t("patient.back")}
      </Link>
      <h1 className="mt-3 font-display text-4xl tracking-tight">{patient.name}</h1>
      <p className="mt-1 text-sm text-ink/60">
        {formatPhone(patient.phone)}
        {patient.tag ? ` · ${t("patient.child")}` : ""} · {patient.visits.length}{" "}
        {patient.visits.length === 1 ? t("patient.visit") : t("patient.visits")}
      </p>

      {patient.visits.length === 0 ? (
        <p className="mt-8 text-sm text-ink/55">{t("patient.none")}</p>
      ) : (
        <ol className="relative mt-8 space-y-5 border-l border-line pl-5">
          {patient.visits.map((visit) => {
            const doctor = doctors.find((d) => d.id === visit.doctorId)
            const medicine = localized(visit.medicine, lang)
            return (
              <li key={visit.id} className="relative">
                <span className="absolute top-1.5 -left-[1.42rem] h-2.5 w-2.5 rounded-full bg-teal" />
                <p className="text-xs font-semibold tracking-wide text-gold uppercase">
                  {formatPretty(visit.date, lang)}
                  {doctor ? ` · ${opdName(doctor.opd, lang)}` : ""}
                </p>
                <p className="mt-1 font-medium">{localized(visit.note, lang)}</p>
                {medicine ? (
                  <p className="text-sm text-ink/60">
                    {t("patient.medicine")}: {medicine}
                  </p>
                ) : null}
                {visit.photo ? (
                  <img src={visit.photo} alt="" className="mt-2 max-h-40 rounded-xl border border-line" />
                ) : null}
              </li>
            )
          })}
        </ol>
      )}
    </StaffFrame>
  )
}
