import { useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { Button, PatientFrame, Ticket } from "../components/ui"
import { opdName, useI18n, whatsAppUrl } from "../lib/i18n"
import { estimate } from "../lib/queue"
import { useClinic } from "../lib/store"
import { formatClock } from "../lib/time"

export default function Confirm() {
  const { id } = useParams()
  const { tokens, doctors, clinic, cancelToken } = useClinic()
  const { t, lang } = useI18n()
  const token = tokens.find((item) => item.id === id)

  useEffect(() => {
    if (token) sessionStorage.setItem("clinic-my-token", token.id)
  }, [token])

  if (!token) {
    return (
      <PatientFrame>
        <h1 className="font-display text-4xl">{t("confirm.missing")}</h1>
        <Link to="/book" className="mt-6 inline-block font-semibold text-teal">
          {t("confirm.new")}
        </Link>
      </PatientFrame>
    )
  }

  const doctor = doctors.find((item) => item.id === token.doctorId)
  const session = clinic.sessions.find((item) => item.id === token.sessionId)
  const est = estimate(token, tokens, clinic.sessions)
  const clock = est.when ? formatClock(est.when, lang) : ""
  const when =
    token.status === "cancelled"
      ? t("confirm.cancelled")
      : token.status === "done"
        ? t("confirm.done")
        : token.status === "serving"
          ? t("confirm.serving")
          : clock
            ? t("confirm.eta", { time: clock })
            : ""

  function sendWhatsApp() {
    const text = t("wa.confirm", {
      clinic: clinic.name,
      n: token.number,
      opd: opdName(doctor?.opd, lang),
      time: clock || "—",
    })
    window.open(whatsAppUrl(token.phone, text), "_blank", "noopener")
  }

  return (
    <PatientFrame>
      <Ticket token={token} doctor={doctor} session={session} when={when} />
      <div className="no-print mt-5 space-y-2">
        {token.status !== "cancelled" && token.status !== "done" ? (
          <Link
            to={`/queue/${token.id}`}
            className="flex w-full items-center justify-center rounded-2xl bg-teal px-5 py-3.5 font-semibold text-white"
          >
            {t("confirm.live")}
          </Link>
        ) : null}
        {token.status !== "cancelled" ? (
          <Button type="button" tone="ghost" className="w-full" onClick={sendWhatsApp}>
            {t("confirm.whatsapp")}
          </Button>
        ) : null}
        {token.status === "waiting" ? (
          <Button
            type="button"
            tone="danger"
            className="w-full"
            onClick={() => {
              if (window.confirm(t("confirm.cancelAsk"))) cancelToken(token.id)
            }}
          >
            {t("confirm.cancel")}
          </Button>
        ) : null}
        <button type="button" onClick={() => window.print()} className="w-full py-2 text-sm text-ink/50">
          {t("confirm.print")}
        </button>
      </div>
    </PatientFrame>
  )
}
