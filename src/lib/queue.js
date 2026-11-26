import { dateKey, formatClock, sessionStartOn } from "./time"

export const MINUTES_PER_PATIENT = 8
const BLOCKING = new Set(["waiting", "arrived", "serving"])

export function peopleAhead(tokens, token) {
  return tokens.filter(
    (t) =>
      t.doctorId === token.doctorId &&
      t.date === token.date &&
      t.number < token.number &&
      BLOCKING.has(t.status),
  ).length
}

export function nowServing(tokens, doctorId, date) {
  return (
    tokens.find(
      (t) => t.doctorId === doctorId && t.date === date && t.status === "serving",
    ) || null
  )
}

export function upcoming(tokens, doctorId, date, limit = 3) {
  return tokens
    .filter(
      (t) =>
        t.doctorId === doctorId &&
        t.date === date &&
        (t.status === "waiting" || t.status === "arrived"),
    )
    .sort((a, b) => a.number - b.number)
    .slice(0, limit)
}

export function heldTokens(tokens, doctorId, date) {
  return tokens
    .filter((t) => t.doctorId === doctorId && t.date === date && t.status === "hold")
    .sort((a, b) => a.number - b.number)
}

export function nextNumber(tokens, doctorId, date) {
  const nums = tokens
    .filter((t) => t.doctorId === doctorId && t.date === date)
    .map((t) => t.number)
  return nums.length ? Math.max(...nums) + 1 : 1
}

export function activeToken(tokens, phone, doctorId, date) {
  return (
    tokens.find(
      (t) =>
        t.phone === phone &&
        t.doctorId === doctorId &&
        t.date === date &&
        ["waiting", "arrived", "serving", "hold"].includes(t.status),
    ) || null
  )
}

export function estimate(token, tokens, sessions, now = new Date()) {
  if (token.status === "serving") {
    return { ahead: 0, when: now, minutes: 0 }
  }
  if (["done", "cancelled", "noshow", "hold"].includes(token.status)) {
    return { ahead: 0, when: null, minutes: 0 }
  }

  const ahead = peopleAhead(tokens, token)
  const session = sessions.find((s) => s.id === token.sessionId)
  const start = session ? sessionStartOn(token.date, session.start) : now
  let when
  if (token.date !== dateKey(now)) {
    when = new Date(start.getTime() + ahead * MINUTES_PER_PATIENT * 60000)
  } else {
    const fromNow = new Date(now.getTime() + ahead * MINUTES_PER_PATIENT * 60000)
    when = new Date(Math.max(fromNow.getTime(), start.getTime()))
  }
  const minutes = Math.max(0, Math.round((when.getTime() - now.getTime()) / 60000))
  return { ahead, when, minutes, clock: formatClock(when) }
}

export function summarize(tokens, date) {
  const list = tokens.filter((t) => t.date === date && t.status !== "cancelled")
  const noShow = list.filter((t) => t.status === "noshow").length
  const finished = list.filter((t) => t.status === "done" && (t.servedAt || t.doneAt))
  let avgWait = null
  if (finished.length) {
    const total = finished.reduce((sum, t) => {
      const start = new Date(t.arrivedAt || t.bookedAt).getTime()
      const end = new Date(t.servedAt || t.doneAt).getTime()
      return sum + Math.max(0, end - start)
    }, 0)
    avgWait = Math.round(total / finished.length / 60000)
  }
  return { patients: list.length, noShow, avgWait, done: finished.length }
}

export function latestTokenForPhone(tokens, phone) {
  const today = dateKey()
  const mine = tokens.filter((t) => t.phone === phone && t.status !== "cancelled")
  if (!mine.length) return null
  const current = mine.filter((t) => t.date >= today)
  const pool = current.length ? current : mine
  return [...pool].sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number)[0]
}
