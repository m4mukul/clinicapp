import { Link, NavLink, Navigate } from "react-router-dom"
import { LangToggle, opdName, sessionTitle, useI18n } from "../lib/i18n"
import { homeFor, useClinic } from "../lib/store"
import { dayWord, formatHHMM, formatPhone } from "../lib/time"

export const inputClass =
  "w-full rounded-2xl border border-line bg-card px-4 py-3.5 text-base text-ink outline-none ring-teal/30 placeholder:text-ink/35 focus:ring-2"

const STATUS_TONE = {
  waiting: "bg-sand text-ink",
  arrived: "bg-mint text-teal",
  serving: "bg-teal text-white",
  hold: "bg-sand text-gold",
  noshow: "bg-rose/10 text-rose",
  done: "bg-ink/5 text-ink/45",
  cancelled: "bg-ink/5 text-ink/40",
}

export function StatusPill({ status }) {
  const { t } = useI18n()
  const tone = STATUS_TONE[status] || "bg-sand text-ink"
  return (
    <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {t(`status.${status}`)}
    </span>
  )
}

export function Field({ label, children, hint }) {
  return (
    <div>
      <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
        {label}
      </span>
      {children}
      {hint ? <span className="mt-1.5 block text-sm text-ink/55">{hint}</span> : null}
    </div>
  )
}

export function Button({ children, tone = "solid", className = "", ...props }) {
  const tones = {
    solid: "bg-teal text-white hover:bg-teal/90",
    ghost: "bg-transparent text-ink border border-line hover:bg-card",
    quiet: "bg-sand text-ink hover:bg-sand/80",
    danger: "bg-transparent text-rose",
  }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-semibold transition focus-visible:ring-2 focus-visible:ring-teal focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 ${tones[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function PatientFrame({ children, brand = true }) {
  const { clinic } = useClinic()
  const { t } = useI18n()
  return (
    <div className="min-h-screen bg-[radial-gradient(900px_420px_at_50%_-80px,#efe4cc,transparent)] bg-paper text-ink">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pt-5 pb-12">
        <div className={`no-print mb-6 flex items-center gap-3 ${brand ? "justify-between" : "justify-end"}`}>
          {brand ? (
            <Link to="/" className="flex min-w-0 items-center gap-3">
              <span className="truncate text-sm font-semibold">{clinic.name}</span>
              <span className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
                {t("common.queue")}
              </span>
            </Link>
          ) : null}
          <LangToggle />
        </div>
        {children}
      </div>
    </div>
  )
}

const NAV = {
  reception: [
    { to: "/reception", label: "nav.today" },
    { to: "/walk-in", label: "nav.walkin" },
    { to: "/search", label: "nav.search" },
  ],
  doctor: [{ to: "/doctor", label: "nav.doctor" }],
  malik: [
    { to: "/report", label: "nav.report" },
    { to: "/settings", label: "nav.settings" },
  ],
}

export function StaffFrame({ children }) {
  const { staff, clinic, logout } = useClinic()
  const { t } = useI18n()
  const links = NAV[staff?.role] || []
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="no-print sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{clinic.name}</p>
            <p className="text-xs text-gold">
              {t(`role.${staff?.role}`) || t("role.staff")} · {staff?.name}
            </p>
          </div>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm font-medium ${isActive ? "bg-ink text-paper" : "text-ink/70 hover:bg-sand"}`
                }
              >
                {t(item.label)}
              </NavLink>
            ))}
          </nav>
          <LangToggle />
          <button
            type="button"
            onClick={logout}
            className="rounded-full px-3 py-1.5 text-sm font-medium text-ink/70 hover:bg-sand"
          >
            {t("common.logout")}
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 pt-5 pb-28 md:pb-16">{children}</main>
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card md:hidden">
        <div className="mx-auto grid max-w-3xl" style={{ gridTemplateColumns: `repeat(${Math.max(links.length, 1)}, 1fr)` }}>
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-2 py-3 text-center text-sm font-semibold ${isActive ? "text-teal" : "text-ink/50"}`
              }
            >
                {t(item.label)}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

export function Ticket({ token, doctor, session, when, extra }) {
  const { clinic } = useClinic()
  const { t, lang } = useI18n()
  return (
    <article className="relative overflow-hidden rounded-[28px] border border-line bg-card px-6 py-7 shadow-[0_24px_60px_-36px_rgba(23,32,51,0.55)]">
      <span className="absolute top-[46%] -left-3 h-6 w-6 rounded-full bg-paper" />
      <span className="absolute top-[46%] -right-3 h-6 w-6 rounded-full bg-paper" />
      <p className="text-center text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
        {clinic.name}
      </p>
      <p className="mt-1 text-center text-sm text-ink/70">
        {opdName(doctor?.opd, lang) || t("common.opd")}
        {doctor ? ` · ${doctor.name}` : ""}
      </p>
      <p className="mt-1 text-center text-sm text-ink/55">
        {dayWord(token.date, lang)}
        {session ? ` · ${sessionTitle(session, lang)}` : ""}
        {session ? ` · ${formatHHMM(session.start)} – ${formatHHMM(session.end)}` : ""}
      </p>
      <div className="my-5 border-t border-dashed border-line" />
      <p className="text-center text-[11px] font-semibold tracking-[0.16em] text-ink/45 uppercase">
        {t("common.token")}
      </p>
      <p className="text-center font-display text-7xl leading-none tracking-tight text-ink">
        #{token.number}
      </p>
      {when ? <p className="mt-3 text-center text-sm text-ink/70">{when}</p> : null}
      <div className="mt-5 border-t border-dashed border-line" />
      <div className="mt-4 text-center">
        <p className="font-semibold">{token.name}</p>
        <p className="text-sm text-ink/60">{formatPhone(token.phone)}</p>
        {extra}
      </div>
    </article>
  )
}

export function Guard({ roles, children }) {
  const { staff } = useClinic()
  if (!staff) {
    return <RequireLogin />
  }
  if (!roles.includes(staff.role)) {
    return <GoHome role={staff.role} />
  }
  return children
}

function RequireLogin() {
  return <Redirect to="/login" />
}

function GoHome({ role }) {
  return <Redirect to={homeFor(role)} />
}

function Redirect({ to }) {
  return <Navigate to={to} replace />
}
