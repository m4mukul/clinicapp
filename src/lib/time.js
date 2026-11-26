export function dateKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function addDays(key, n) {
  const [y, m, d] = key.split("-").map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + n)
  return dateKey(dt)
}

export function parseMinutes(hhmm) {
  const [h, m] = String(hhmm).split(":").map(Number)
  return h * 60 + (m || 0)
}

export function formatHHMM(hhmm) {
  const [h, m] = String(hhmm).split(":").map(Number)
  const suffix = h >= 12 ? "PM" : "AM"
  const hr = h % 12 || 12
  if (!m) return `${hr} ${suffix}`
  return `${hr}:${String(m).padStart(2, "0")} ${suffix}`
}

export function formatClock(date, lang = "en") {
  return date.toLocaleTimeString(lang === "hi" ? "hi-IN" : "en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

export function formatPretty(key, lang = "en") {
  if (!key) return ""
  if (key === dateKey()) return lang === "hi" ? "आज" : "Today"
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
  })
}

const SHORT_WEEK = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  hi: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
}

export function shortWeekday(key, lang = "en") {
  const [y, m, d] = key.split("-").map(Number)
  const list = SHORT_WEEK[lang] || SHORT_WEEK.en
  return list[new Date(y, m - 1, d).getDay()]
}

export function sessionStartOn(key, hhmm) {
  const [y, m, d] = key.split("-").map(Number)
  const [h, min] = hhmm.split(":").map(Number)
  return new Date(y, m - 1, d, h, min || 0, 0, 0)
}

export function sessionPhase(session, key, now = new Date()) {
  if (key !== dateKey(now)) return "open"
  const mins = now.getHours() * 60 + now.getMinutes()
  if (mins > parseMinutes(session.end)) return "over"
  if (mins >= parseMinutes(session.start)) return "live"
  return "soon"
}

export function defaultSessionId(sessions, key, now = new Date()) {
  if (!sessions?.length) return ""
  if (key !== dateKey(now)) return sessions[0].id
  const mins = now.getHours() * 60 + now.getMinutes()
  const open = sessions.find((s) => mins <= parseMinutes(s.end))
  return (open || sessions[sessions.length - 1]).id
}

export function phoneInput(value) {
  const raw = String(value ?? "").replace(/\D/g, "")
  if (raw.length > 10 && raw.startsWith("91")) return raw.slice(-10)
  return raw.slice(0, 10)
}

export function formatPhone(phone) {
  const d = phoneInput(phone)
  if (d.length !== 10) return phone ? String(phone) : ""
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`
}

export function ordinalVisit(pastCount, lang = "en") {
  const n = pastCount + 1
  if (lang === "hi") {
    const words = { 1: "पहली", 2: "दूसरी", 3: "तीसरी", 4: "चौथी" }
    return `${words[n] || `${n}वीं`} विज़िट`
  }
  const mod100 = n % 100
  const mod10 = n % 10
  const suffix =
    mod100 >= 11 && mod100 <= 13 ? "th" : mod10 === 1 ? "st" : mod10 === 2 ? "nd" : mod10 === 3 ? "rd" : "th"
  return `${n}${suffix} visit`
}

export function dayWord(key, lang = "en") {
  const today = dateKey()
  if (key === today) return lang === "hi" ? "आज" : "Today"
  if (key === addDays(today, 1)) return lang === "hi" ? "कल" : "Tomorrow"
  return formatPretty(key, lang)
}
