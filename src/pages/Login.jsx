import { useState } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { Button, Field, PatientFrame, inputClass } from "../components/ui"
import { useI18n } from "../lib/i18n"
import { DEMO_OTP, STAFF, homeFor, useClinic } from "../lib/store"
import { phoneInput } from "../lib/time"

export default function Login() {
  const { staff, login } = useClinic()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [error, setError] = useState("")

  if (staff) return <Navigate to={homeFor(staff.role)} replace />

  function submit(event) {
    event.preventDefault()
    const result = login(phone, otp)
    if (!result.ok) {
      setError(result.error)
      return
    }
    navigate(homeFor(result.staff.role), { replace: true })
  }

  return (
    <PatientFrame>
      <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">{t("login.kicker")}</p>
      <h1 className="mt-2 font-display text-4xl tracking-tight">{t("login.title")}</h1>
      <p className="mt-2 text-sm text-ink/65">{t("login.sub")}</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label={t("login.mobile")}>
          <input
            className={inputClass}
            inputMode="numeric"
            autoComplete="tel"
            placeholder={t("login.mobilePh")}
            value={phone}
            onChange={(e) => setPhone(phoneInput(e.target.value))}
          />
        </Field>
        <Field label={t("login.otp")}>
          <input
            className={`${inputClass} tracking-[0.4em]`}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="••••"
            maxLength={4}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
          />
        </Field>
        {error ? <p className="text-sm text-rose">{t(`error.${error}`)}</p> : null}
        <Button type="submit" className="w-full">
          {t("login.submit")}
        </Button>
      </form>

      <div className="mt-8">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
          {t("login.demo", { otp: DEMO_OTP })}
        </p>
        <div className="mt-3 grid gap-2">
          {STAFF.map((person) => (
            <button
              key={person.phone}
              type="button"
              onClick={() => {
                setPhone(person.phone)
                setOtp(DEMO_OTP)
                setError("")
              }}
              className="flex items-center justify-between rounded-2xl border border-line bg-card px-4 py-3 text-left"
            >
              <span>
                <span className="block font-semibold">{person.name}</span>
                <span className="text-sm text-ink/55">{t(`role.${person.role}`)}</span>
              </span>
              <span className="text-sm text-ink/45">{person.phone.slice(-4)}</span>
            </button>
          ))}
        </div>
      </div>
    </PatientFrame>
  )
}
