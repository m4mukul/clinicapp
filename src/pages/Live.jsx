import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { PatientFrame } from "../components/ui"
import { opdName, useI18n } from "../lib/i18n"
import { estimate, nowServing } from "../lib/queue"
import { useClinic } from "../lib/store"
import { formatClock } from "../lib/time"

export default function Live() {
  const { id } = useParams()
  const { tokens, doctors, clinic } = useClinic()
  const { t, lang } = useI18n()
  const token = tokens.find((item) => item.id === id)
  const [, setTick] = useState(0)
  const [remind, setRemind] = useState(false)

  useEffect(() => {
    if (token) sessionStorage.setItem("clinic-my-token", token.id)
  }, [token])

  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 10000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!remind || !token || typeof Notification === "undefined") return
    const est = estimate(token, tokens, clinic.sessions)
    const due = token.status === "serving" || (est.ahead <= 1 && ["waiting", "arrived"].includes(token.status))
    if (!due || Notification.permission !== "granted") return
    const mark = `${token.id}:${token.status}:${est.ahead}`
    if (sessionStorage.getItem("clinic-remind") === mark) return
    sessionStorage.setItem("clinic-remind", mark)
    const title = token.status === "serving" ? t("live.notifiedNow") : t("live.notifiedSoon")
    new Notification(title, { body: t("live.notifiedBody", { n: token.number }) })
  }, [remind, token, tokens, clinic.sessions, t])

  if (!token) {
    return (
      <PatientFrame>
        <h1 className="font-display text-4xl">{t("live.missing")}</h1>
        <Link to="/" className="mt-6 inline-block font-semibold text-teal">
          {t("live.home")}
        </Link>
      </PatientFrame>
    )
  }

  const doctor = doctors.find((item) => item.id === token.doctorId)
  const serving = nowServing(tokens, token.doctorId, token.date)
  const est = estimate(token, tokens, clinic.sessions)
  const mine = token.status === "serving"
  const closed = ["done", "cancelled", "noshow"].includes(token.status)

  let headline = t("live.now")
  let message = est.ahead > 0 ? t("live.ahead", { n: est.ahead }) : t("live.next")
  if (mine) {
    headline = t("live.notifiedNow")
    message = t("live.comeIn")
  } else if (token.status === "done") {
    headline = t("live.doneTitle")
    message = t("live.doneBody")
  } else if (token.status === "cancelled") {
    headline = t("live.cancelTitle")
    message = t("live.cancelBody")
  } else if (token.status === "noshow") {
    headline = t("live.noshowTitle")
    message = t("live.noshowBody")
  } else if (token.status === "hold") {
    headline = t("live.holdTitle")
    message = t("live.holdBody")
  }

  async function enableRemind() {
    if (typeof Notification === "undefined") return
    const perm = await Notification.requestPermission()
    if (perm === "granted") setRemind(true)
  }

  return (
    <PatientFrame>
      <p className="text-sm text-ink/60">
        {opdName(doctor?.opd, lang)} · {doctor?.name}
      </p>
      <p className="mt-6 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">{headline}</p>
      <p key={serving?.number || "none"} className="token-pop font-display text-8xl leading-none tracking-tight">
        {serving ? `#${serving.number}` : "—"}
      </p>
      {!serving && !closed ? <p className="mt-2 text-sm text-ink/55">{t("live.none")}</p> : null}

      <div className="mt-8 rounded-[28px] border border-line bg-card px-5 py-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">{t("live.yours")}</p>
            <p className="font-display text-5xl leading-none">#{token.number}</p>
          </div>
          <p className="max-w-[10rem] text-right text-sm font-medium text-ink/70">{message}</p>
        </div>
        {!closed && !mine && token.status !== "hold" && est.when ? (
          <p className="mt-4 text-sm text-ink/70">
            {est.minutes > 0 ? `${t("live.wait", { n: est.minutes })} · ` : ""}
            {t("live.eta", { time: formatClock(est.when, lang) })}
          </p>
        ) : null}
      </div>

      <p className="mt-5 flex items-center gap-2 text-xs font-semibold tracking-wide text-teal uppercase">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal" />
        {t("live.badge")}
      </p>

      {!closed && token.status !== "serving" && typeof Notification !== "undefined" ? (
        <button type="button" onClick={enableRemind} className="no-print mt-4 text-sm font-semibold text-ink/70">
          {remind ? t("live.remindOn") : t("live.remind")}
        </button>
      ) : null}

      <Link to={`/token/${token.id}`} className="no-print mt-6 block text-sm font-semibold text-ink/60">
        {t("live.slip")}
      </Link>
    </PatientFrame>
  )
}
