import { StaffFrame } from "../components/ui"
import { opdName, useI18n } from "../lib/i18n"
import { summarize } from "../lib/queue"
import { useClinic } from "../lib/store"
import { dateKey, shortWeekday } from "../lib/time"

export default function Report() {
  const { tokens, doctors, pastDays = [], clinic } = useClinic()
  const { t, lang } = useI18n()
  const today = dateKey()
  const stats = summarize(tokens, today)
  const days = [
    ...pastDays,
    { date: today, patients: stats.patients, noShow: stats.noShow, avgWait: stats.avgWait || 0 },
  ].slice(-7)
  const max = Math.max(1, ...days.map((d) => d.patients))

  return (
    <StaffFrame>
      <p className="text-sm font-medium text-gold">{t("report.kicker", { name: clinic.name })}</p>
      <h1 className="font-display text-4xl tracking-tight">{t("report.title")}</h1>

      <div className="mt-6 grid grid-cols-3 gap-2">
        <Stat label={t("report.patients")} value={stats.patients} />
        <Stat label={t("report.wait")} value={stats.avgWait == null ? "—" : t("common.min", { n: stats.avgWait })} />
        <Stat label={t("report.noshow")} value={stats.noShow} />
      </div>

      <section className="mt-6 rounded-[28px] border border-line bg-card px-4 py-5">
        <h2 className="text-sm font-semibold text-gold">{t("report.week")}</h2>
        <div className="mt-4 flex h-44 items-end gap-2">
          {days.map((day) => {
            const isToday = day.date === today
            return (
              <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs font-semibold tabular-nums text-ink/70">{day.patients}</span>
                <div
                  className={`w-full rounded-t-lg ${isToday ? "bg-teal" : "bg-teal/30"}`}
                  style={{ height: `${Math.max(8, (day.patients / max) * 78)}%` }}
                />
                <span className={`text-[11px] ${isToday ? "font-semibold text-ink" : "text-ink/45"}`}>
                  {isToday ? t("day.today") : shortWeekday(day.date, lang)}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <ul className="mt-4 space-y-2">
        {doctors.filter((d) => d.active).map((doctor) => {
          const count = tokens.filter(
            (t) => t.doctorId === doctor.id && t.date === today && t.status !== "cancelled",
          ).length
          return (
            <li
              key={doctor.id}
              className="flex items-center justify-between rounded-2xl border border-line bg-card px-4 py-3"
            >
              <span>
                <span className="block font-semibold">{opdName(doctor.opd, lang)}</span>
                <span className="text-sm text-ink/55">{doctor.name}</span>
              </span>
              <span className="font-display text-3xl">{count}</span>
            </li>
          )
        })}
      </ul>
      <button type="button" onClick={() => downloadMonth(tokens, doctors, pastDays, today)} className="mt-5 text-sm font-semibold text-teal">
        {t("report.download")}
      </button>
    </StaffFrame>
  )
}

function downloadMonth(tokens, doctors, pastDays, today) {
  const month = today.slice(0, 7)
  const doctorName = (id) => doctors.find((d) => d.id === id)?.opd || id
  const lines = [["date", "token", "name", "phone", "opd", "status", "source"]]
  tokens
    .filter((token) => token.date.startsWith(month))
    .forEach((token) => {
      lines.push([token.date, token.number, token.name, token.phone, doctorName(token.doctorId), token.status, token.source])
    })
  pastDays
    .filter((day) => day.date.startsWith(month))
    .forEach((day) => {
      lines.push([day.date, "", `patients ${day.patients}`, "", "", `no-show ${day.noShow}`, `avg ${day.avgWait}m`])
    })
  const csv = lines.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n")
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = `clinic-report-${month}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-3 py-4">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">{label}</p>
      <p className="mt-1 font-display text-3xl leading-none">{value}</p>
    </div>
  )
}
