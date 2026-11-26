import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { LangToggle, opdName, useI18n } from "../lib/i18n"
import { nowServing, upcoming } from "../lib/queue"
import { useClinic } from "../lib/store"
import { dateKey } from "../lib/time"

const DOCTOR_KEY = "clinic-tv-doctor"
const SOUND_KEY = "clinic-tv-sound"

function chime() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return
  const ctx = new AudioCtx()
  ;[523.25, 659.25, 783.99].forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.value = freq
    const start = ctx.currentTime + i * 0.16
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.34)
  })
  window.setTimeout(() => ctx.close(), 1200)
}

export default function Tv() {
  const { clinic, doctors, tokens } = useClinic()
  const { t, lang } = useI18n()
  const today = dateKey()
  const active = doctors.filter((d) => d.active)
  const [doctorId, setDoctorId] = useState(
    () => localStorage.getItem(DOCTOR_KEY) || active[0]?.id || doctors[0]?.id || "",
  )
  const [sound, setSound] = useState(() => localStorage.getItem(SOUND_KEY) === "on")
  const chosen = active.find((d) => d.id === doctorId) || active[0] || doctors[0]
  const serving = chosen ? nowServing(tokens, chosen.id, today) : null
  const nextUp = chosen ? upcoming(tokens, chosen.id, today, 3) : []
  const first = useRef(true)
  const soundOn = useRef(sound)
  const servingId = serving?.id

  useEffect(() => {
    soundOn.current = sound
  }, [sound])

  useEffect(() => {
    if (chosen) localStorage.setItem(DOCTOR_KEY, chosen.id)
  }, [chosen])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (soundOn.current && servingId) chime()
  }, [servingId])

  function toggleSound() {
    const next = !sound
    setSound(next)
    localStorage.setItem(SOUND_KEY, next ? "on" : "off")
    if (next) chime()
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0c1614] text-[#f4efe4]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(45,212,191,0.18),transparent_55%)]" />
      <header className="relative z-10 flex items-start justify-between gap-4 px-6 py-5 sm:px-10">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#d7b56d] uppercase">
            {clinic.name}
          </p>
          <p className="mt-1 text-lg text-white/80">{opdName(chosen?.opd, lang)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {active.length > 1
            ? active.map((doctor) => (
                <button
                  key={doctor.id}
                  type="button"
                  onClick={() => setDoctorId(doctor.id)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                    doctor.id === chosen?.id ? "bg-white text-[#0c1614]" : "bg-white/10 text-white/80"
                  }`}
                >
                  {opdName(doctor.opd, lang)}
                </button>
              ))
            : null}
          <button
            type="button"
            onClick={toggleSound}
            className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/80"
          >
            {sound ? t("tv.soundOn") : t("tv.soundOff")}
          </button>
          <LangToggle tone="dark" />
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
        <p className="text-sm font-semibold tracking-[0.28em] text-white/50 uppercase">{t("tv.now")}</p>
        <p
          key={serving?.id || "empty"}
          aria-live="polite"
          className="token-pop mt-2 font-display text-[clamp(7rem,28vw,16rem)] leading-none font-semibold tracking-tight text-white"
        >
          {serving ? serving.number : "—"}
        </p>
        {serving ? <p className="mt-2 text-xl text-white/70">{serving.name}</p> : (
          <p className="mt-3 text-white/50">{t("tv.none")}</p>
        )}

        <div className="mt-12">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-white/40 uppercase">{t("tv.next")}</p>
          <div className="mt-3 flex items-end justify-center gap-8 sm:gap-14">
            {nextUp.length === 0 ? (
              <p className="text-white/40">{t("tv.emptyLine")}</p>
            ) : (
              nextUp.map((token) => (
                <p key={token.id} className="font-display text-5xl text-white/85 sm:text-6xl">
                  {token.number}
                </p>
              ))
            )}
          </div>
        </div>
      </main>

      <footer className="relative z-10 flex items-center justify-between px-6 py-4 text-xs tracking-wide text-white/40 sm:px-10">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
          {t("tv.live")}
        </span>
        <Link to="/" className="hover:text-white/70">
          {t("tv.home")}
        </Link>
      </footer>
    </div>
  )
}
