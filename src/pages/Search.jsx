import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { StaffFrame } from "../components/ui"
import { useI18n } from "../lib/i18n"
import { useClinic } from "../lib/store"
import { formatPhone, formatPretty, phoneInput } from "../lib/time"

export default function Search() {
  const { patients } = useClinic()
  const { t, lang } = useI18n()
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const digits = phoneInput(query)

  const results = useMemo(() => {
    if (q.length < 2 && digits.length < 3) return []
    return patients
      .filter((p) => {
        const byName = p.name.toLowerCase().includes(q)
        const byPhone = digits.length >= 3 && p.phone.includes(digits)
        return byName || byPhone
      })
      .sort((a, b) => b.visits.length - a.visits.length || a.name.localeCompare(b.name))
      .slice(0, 20)
  }, [patients, q, digits])

  return (
    <StaffFrame>
      <h1 className="font-display text-4xl tracking-tight">{t("search.title")}</h1>
      <p className="mt-1 text-sm text-ink/60">{t("search.sub")}</p>
      <input
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("search.ph")}
        className="mt-5 w-full rounded-2xl border border-line bg-card px-4 py-3.5 outline-none ring-teal/30 focus:ring-2"
      />

      {q.length < 2 && digits.length < 3 ? (
        <p className="mt-6 text-sm text-ink/50">{t("search.hint")}</p>
      ) : results.length === 0 ? (
        <p className="mt-6 text-sm text-ink/50">{t("search.none")}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {results.map((patient) => {
            const last = patient.visits[0]
            return (
              <li key={patient.id}>
                <Link
                  to={`/patient/${patient.id}`}
                  className="flex items-center justify-between rounded-2xl border border-line bg-card px-4 py-3"
                >
                  <span>
                    <span className="block font-semibold">
                      {patient.name}
                      {patient.tag ? (
                        <span className="ml-2 text-xs font-medium text-gold">({t("patient.child")})</span>
                      ) : null}
                    </span>
                    <span className="text-sm text-ink/55">{formatPhone(patient.phone)}</span>
                  </span>
                  <span className="text-right text-sm text-ink/60">
                    {patient.visits.length}{" "}
                    {patient.visits.length === 1 ? t("search.visit") : t("search.visits")}
                    <span className="block text-xs">
                      {last ? t("search.last", { date: formatPretty(last.date, lang) }) : t("search.noVisit")}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </StaffFrame>
  )
}
