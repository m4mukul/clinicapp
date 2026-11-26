import { useMemo, useState } from "react"
import { StaffFrame, StatusPill } from "../components/ui"
import { opdName, useI18n } from "../lib/i18n"
import { useClinic } from "../lib/store"
import { dateKey, formatPhone, phoneInput } from "../lib/time"

export default function Today() {
  const { tokens, doctors, markArrived, markNoShow, requeue } = useClinic()
  const { t, lang } = useI18n()
  const today = dateKey()
  const [doctorId, setDoctorId] = useState("all")
  const [query, setQuery] = useState("")

  const visibleDoctors = doctors.filter((d) => doctorId === "all" || d.id === doctorId)
  const q = query.trim().toLowerCase()
  const qDigits = phoneInput(query)

  const rows = useMemo(() => {
    return tokens
      .filter((t) => t.date === today && t.status !== "cancelled")
      .filter((t) => doctorId === "all" || t.doctorId === doctorId)
      .filter((t) => {
        if (!q) return true
        return (
          t.name.toLowerCase().includes(q) ||
          String(t.number) === q.replace("#", "") ||
          (qDigits.length >= 3 && t.phone.includes(qDigits))
        )
      })
      .sort((a, b) => a.number - b.number)
  }, [tokens, today, doctorId, q, qDigits])

  const total = tokens.filter((t) => t.date === today && t.status !== "cancelled").length

  return (
    <StaffFrame>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl tracking-tight">{t("today.title")}</h1>
          <p className="mt-1 text-sm text-ink/60">{t("today.sub", { n: total })}</p>
        </div>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto">
        <FilterChip active={doctorId === "all"} onClick={() => setDoctorId("all")}>
          {t("today.all")}
        </FilterChip>
        {doctors.filter((d) => d.active).map((doctor) => (
          <FilterChip
            key={doctor.id}
            active={doctorId === doctor.id}
            onClick={() => setDoctorId(doctor.id)}
          >
            {opdName(doctor.opd, lang)}
          </FilterChip>
        ))}
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("today.searchPh")}
        className="mt-3 w-full rounded-2xl border border-line bg-card px-4 py-3 outline-none ring-teal/30 focus:ring-2"
      />

      <div className="mt-5 space-y-6">
        {visibleDoctors.map((doctor) => {
          const list = rows.filter((t) => t.doctorId === doctor.id)
          if (doctorId === "all" && !list.length && !doctor.active) return null
          return (
            <section key={doctor.id}>
                <h2 className="text-sm font-semibold text-gold">
                {opdName(doctor.opd, lang)}
                <span className="ml-2 font-normal text-ink/45">{doctor.name}</span>
              </h2>
              {list.length === 0 ? (
                <p className="mt-2 text-sm text-ink/50">{t("today.empty")}</p>
              ) : (
                <ul className="mt-2 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
                  {list.map((token) => (
                    <li
                      key={token.id}
                      className={`flex items-center gap-3 px-4 py-3 ${token.status === "serving" ? "bg-mint" : ""}`}
                    >
                      <span className="w-12 font-display text-3xl leading-none">#{token.number}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{token.name}</span>
                        <span className="block truncate text-xs text-ink/50">
                          {formatPhone(token.phone)}
                          {token.source === "walkin" ? ` · ${t("today.walkin")}` : ""}
                        </span>
                      </span>
                      <span className="flex flex-col items-end gap-1.5">
                        <StatusPill status={token.status} />
                        <RowActions
                          token={token}
                          onArrive={() => markArrived(token.id)}
                          onMiss={() => markNoShow(token.id)}
                          onBack={() => requeue(token.id)}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </StaffFrame>
  )
}

function FilterChip({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
        active ? "bg-ink text-paper" : "bg-card text-ink/70 border border-line"
      }`}
    >
      {children}
    </button>
  )
}

function RowActions({ token, onArrive, onMiss, onBack }) {
  const { t } = useI18n()
  if (token.status === "waiting") {
    return (
      <span className="flex gap-2 text-xs font-semibold">
        <button type="button" className="text-teal" onClick={onArrive}>
          {t("today.arrived")}
        </button>
        <button type="button" className="text-rose" onClick={onMiss}>
          {t("today.miss")}
        </button>
      </span>
    )
  }
  if (token.status === "arrived") {
    return (
      <button type="button" className="text-xs font-semibold text-rose" onClick={onMiss}>
        {t("today.missLong")}
      </button>
    )
  }
  if (token.status === "noshow" || token.status === "hold") {
    return (
      <button type="button" className="text-xs font-semibold text-teal" onClick={onBack}>
        {t("today.back")}
      </button>
    )
  }
  return null
}
