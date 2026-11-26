import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react"
import { activeToken, nextNumber } from "./queue"
import { addDays, dateKey, phoneInput } from "./time"

const DATA_KEY = "clinic-queue-v2"
const STAFF_KEY = "clinic-staff-session"

export const DEMO_OTP = "1234"

export const STAFF = [
  { phone: "9811111111", name: "Priya", role: "reception" },
  { phone: "9822222222", name: "Dr. Meera Sharma", role: "doctor", doctorId: "d1" },
  { phone: "9844444444", name: "Dr. Imran Khan", role: "doctor", doctorId: "d2" },
  { phone: "9833333333", name: "Shadab", role: "malik" },
]

export function homeFor(role) {
  if (role === "reception") return "/reception"
  if (role === "doctor") return "/doctor"
  if (role === "malik") return "/report"
  return "/"
}

const ClinicContext = createContext(null)

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}

function minutesAgo(min) {
  return new Date(Date.now() - min * 60000).toISOString()
}

function promote(tokens, doctorId, date, at) {
  if (tokens.some((t) => t.doctorId === doctorId && t.date === date && t.status === "serving")) {
    return tokens
  }
  const next = tokens
    .filter(
      (t) =>
        t.doctorId === doctorId &&
        t.date === date &&
        (t.status === "waiting" || t.status === "arrived"),
    )
    .sort((a, b) => a.number - b.number)[0]
  if (!next) return tokens
  return tokens.map((t) => (t.id === next.id ? { ...t, status: "serving", servedAt: at } : t))
}

const GENERAL = [
  ["p01", "Ramesh Yadav", "9810001001", "done"],
  ["p02", "Ayesha Khan", "9810001002", "done"],
  ["p03", "Sunita Devi", "9810001003", "done"],
  ["p04", "Imran Qureshi", "9810001004", "done"],
  ["p05", "Neha Patel", "9810001005", "done"],
  ["p06", "Farhan Ali", "9810001006", "done"],
  ["p07", "Lakshmi Bai", "9810001007", "done"],
  ["p08", "Kabir Singh", "9810001008", "done"],
  ["p09", "Pooja Nair", "9810001009", "done"],
  ["p10", "Sameer Joshi", "9810001010", "done"],
  ["p11", "Fatima Bano", "9810001011", "hold"],
  ["p12", "Rohit Das", "9810001012", "serving"],
  ["p13", "Anjali Gupta", "9810001013", "arrived", "walkin"],
  ["p14", "Mohammed Irfan", "9810001014", "noshow"],
  ["p15", "Kavita Reddy", "9810001015", "waiting"],
  ["p16", "Harish Mehta", "9810001016", "waiting"],
  ["p17", "Sana Sheikh", "9810001017", "waiting"],
  ["p18", "Vivek Rao", "9810001018", "waiting"],
]

const CHILD = [
  ["c2", "Zara Khan", "9810002002", "done"],
  ["c3", "Vihaan Patel", "9810002003", "done"],
  ["c4", "Myra Singh", "9810002004", "serving"],
  ["c5", "Reyansh Das", "9810002005", "arrived", "walkin"],
  ["c6", "Amaya Joshi", "9810002006", "waiting"],
  ["c1", "Aarav Yadav", "9810002001", "waiting"],
]

function both(en, hi) {
  return { en, hi }
}

function visitsFor(id, doctorId, status, today) {
  if (id === "p01") {
    return [
      {
        id: "v-p01-c",
        date: today,
        note: both("Fever", "बुखार"),
        medicine: both("Medicine for 5 days", "दवा 5 दिन"),
        doctorId,
      },
      {
        id: "v-p01-b",
        date: addDays(today, -18),
        note: both("Follow-up · better", "फ़ॉलो-अप · ठीक"),
        medicine: both("", ""),
        doctorId,
      },
      {
        id: "v-p01-a",
        date: addDays(today, -40),
        note: both("First visit · checkup", "पहली विज़िट · जाँच"),
        medicine: both("", ""),
        doctorId,
      },
    ]
  }
  if (id === "p12") {
    return [
      {
        id: "v-p12-b",
        date: addDays(today, -12),
        note: both("Fever", "बुखार"),
        medicine: both("Medicine for 5 days", "दवा 5 दिन"),
        doctorId,
      },
      {
        id: "v-p12-a",
        date: addDays(today, -36),
        note: both("First visit · checkup", "पहली विज़िट · जाँच"),
        medicine: both("", ""),
        doctorId,
      },
    ]
  }
  if (id === "c1") {
    return [
      {
        id: "v-c1-a",
        date: addDays(today, -20),
        note: both("First visit · checkup", "पहली विज़िट · जाँच"),
        medicine: both("", ""),
        doctorId: "d2",
      },
    ]
  }
  if (status === "done") {
    return [
      {
        id: `v-${id}-today`,
        date: today,
        note: both("OPD visit", "ओपीडी विज़िट"),
        medicine: both("", ""),
        doctorId,
      },
    ]
  }
  return []
}

function buildQueue(plan, doctorId, today) {
  const patients = []
  const tokens = []
  const done = plan.filter((row) => row[3] === "done")

  plan.forEach((row, index) => {
    const [id, name, phone, status, source = "online"] = row
    const tag = id === "c1" ? "bachcha" : ""
    patients.push({
      id,
      name,
      phone,
      tag,
      visits: visitsFor(id, doctorId, status, today),
    })

    const doneIndex = done.findIndex((d) => d[0] === id)
    let bookedAt = minutesAgo(20 + index)
    let arrivedAt = null
    let servedAt = null
    let doneAt = null

    if (status === "done" && doneIndex >= 0) {
      const doneAgo = (done.length - doneIndex) * 14
      const consult = 8
      const wait = 12 + (doneIndex % 3) * 3
      doneAt = minutesAgo(doneAgo)
      servedAt = minutesAgo(doneAgo + consult)
      arrivedAt = minutesAgo(doneAgo + consult + wait)
      bookedAt = minutesAgo(doneAgo + consult + wait + 35)
    } else if (status === "serving") {
      arrivedAt = minutesAgo(10)
      servedAt = minutesAgo(2)
      bookedAt = minutesAgo(48)
    } else if (status === "arrived") {
      arrivedAt = minutesAgo(6)
      bookedAt = minutesAgo(28)
    } else if (status === "hold") {
      arrivedAt = minutesAgo(22)
      bookedAt = minutesAgo(60)
    } else if (status === "noshow") {
      bookedAt = minutesAgo(70)
    }

    tokens.push({
      id: `t-${doctorId}-${id}`,
      number: index + 1,
      date: today,
      sessionId: "morning",
      doctorId,
      patientId: id,
      name,
      phone,
      source,
      status,
      bookedAt,
      arrivedAt,
      servedAt,
      doneAt,
    })
  })

  return { patients, tokens }
}

export function seed() {
  const today = dateKey()
  const general = buildQueue(GENERAL, "d1", today)
  const child = buildQueue(CHILD, "d2", today)
  const shape = [36, 42, 31, 45, 48, 33]
  const pastDays = shape.map((patients, i) => ({
    date: addDays(today, i - 6),
    patients,
    noShow: 2 + (i % 4),
    avgWait: 11 + (i % 5) * 2,
  }))

  return {
    clinic: {
      name: "Aapka Clinic",
      onlineTokens: true,
      tokenLimit: 60,
      sessions: [
        { id: "morning", label: "", start: "10:00", end: "14:00" },
        { id: "evening", label: "", start: "17:00", end: "21:00" },
      ],
    },
    doctors: [
      { id: "d1", name: "Dr. Meera Sharma", opd: "General OPD", active: true },
      { id: "d2", name: "Dr. Imran Khan", opd: "Child OPD", active: true },
    ],
    patients: [...general.patients, ...child.patients],
    tokens: [...general.tokens, ...child.tokens],
    pastDays,
  }
}

function load() {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (!raw) return seed()
    const parsed = JSON.parse(raw)
    if (!parsed?.clinic || !Array.isArray(parsed.tokens) || !Array.isArray(parsed.doctors)) return seed()
    return parsed
  } catch {
    return seed()
  }
}

function reducer(state, action) {
  switch (action.type) {
    case "hydrate": {
      if (!action.state?.clinic || !Array.isArray(action.state.tokens)) return state
      if (JSON.stringify(state) === JSON.stringify(action.state)) return state
      return action.state
    }
    case "book":
    case "walkin": {
      const phone = phoneInput(action.phone)
      const name = action.name.trim()
      if (phone.length !== 10 || name.length < 2) return state
      const doctor = state.doctors.find((d) => d.id === action.doctorId && d.active)
      const session = state.clinic.sessions.find((s) => s.id === action.sessionId)
      if (!doctor || !session) return state
      if (action.type === "book") {
        if (!state.clinic.onlineTokens) return state
        const used = state.tokens.filter((t) => t.date === action.date && t.status !== "cancelled").length
        if (used >= state.clinic.tokenLimit) return state
        if (activeToken(state.tokens, phone, action.doctorId, action.date)) return state
      }
      let patient = state.patients.find((p) => p.phone === phone)
      let patients = state.patients
      if (!patient) {
        patient = { id: action.patientId, name, phone, tag: "", visits: [] }
        patients = [patient, ...patients]
      }
      const token = {
        id: action.id,
        number: nextNumber(state.tokens, action.doctorId, action.date),
        date: action.date,
        sessionId: action.sessionId,
        doctorId: action.doctorId,
        patientId: patient.id,
        name: patient.name,
        phone,
        source: action.type === "walkin" ? "walkin" : "online",
        status: action.type === "walkin" ? "arrived" : "waiting",
        bookedAt: action.at,
        arrivedAt: action.type === "walkin" ? action.at : null,
        servedAt: null,
        doneAt: null,
      }
      return { ...state, patients, tokens: [...state.tokens, token] }
    }
    case "cancel":
      return {
        ...state,
        tokens: state.tokens.map((t) =>
          t.id === action.id && t.status === "waiting" ? { ...t, status: "cancelled" } : t,
        ),
      }
    case "arrive":
      return {
        ...state,
        tokens: state.tokens.map((t) =>
          t.id === action.id && t.status === "waiting"
            ? { ...t, status: "arrived", arrivedAt: action.at }
            : t,
        ),
      }
    case "noshow": {
      const token = state.tokens.find((t) => t.id === action.id)
      if (!token || !["waiting", "arrived", "serving", "hold"].includes(token.status)) return state
      let tokens = state.tokens.map((t) => (t.id === token.id ? { ...t, status: "noshow" } : t))
      if (token.status === "serving") tokens = promote(tokens, token.doctorId, token.date, action.at)
      return { ...state, tokens }
    }
    case "hold": {
      const token = state.tokens.find((t) => t.id === action.id)
      if (!token || !["waiting", "arrived", "serving"].includes(token.status)) return state
      let tokens = state.tokens.map((t) => (t.id === token.id ? { ...t, status: "hold" } : t))
      if (token.status === "serving") tokens = promote(tokens, token.doctorId, token.date, action.at)
      return { ...state, tokens }
    }
    case "requeue":
      return {
        ...state,
        tokens: state.tokens.map((t) =>
          t.id === action.id && (t.status === "noshow" || t.status === "hold")
            ? { ...t, status: t.arrivedAt ? "arrived" : "waiting" }
            : t,
        ),
      }
    case "next": {
      const today = dateKey()
      const current = state.tokens.find(
        (t) => t.doctorId === action.doctorId && t.date === today && t.status === "serving",
      )
      let tokens = state.tokens
      let patients = state.patients
      if (current) {
        tokens = tokens.map((t) =>
          t.id === current.id ? { ...t, status: "done", doneAt: action.at } : t,
        )
        const typed = (action.note || "").trim()
        const note = typed || { en: "OPD visit", hi: "ओपीडी विज़िट" }
        const medicine = (action.medicine || "").trim()
        patients = patients.map((p) =>
          p.id === current.patientId
            ? {
                ...p,
                visits: [
                  {
                    id: action.visitId,
                    date: today,
                    note,
                    medicine,
                    photo: action.photo || "",
                    doctorId: action.doctorId,
                  },
                  ...p.visits,
                ],
              }
            : p,
        )
      }
      tokens = promote(tokens, action.doctorId, today, action.at)
      return { ...state, tokens, patients }
    }
    case "settings":
      return { ...state, clinic: { ...state.clinic, ...action.patch } }
    case "addDoctor":
      return {
        ...state,
        doctors: [
          ...state.doctors,
          {
            id: action.id,
            name: action.name.trim(),
            opd: action.opd.trim() || "OPD",
            active: true,
          },
        ],
      }
    case "toggleDoctor":
      return {
        ...state,
        doctors: state.doctors.map((d) => (d.id === action.id ? { ...d, active: !d.active } : d)),
      }
    default:
      return state
  }
}

export function ClinicProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load)
  const [staff, setStaff] = useState(() => {
    try {
      const raw = localStorage.getItem(STAFF_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    const next = JSON.stringify(state)
    if (localStorage.getItem(DATA_KEY) !== next) localStorage.setItem(DATA_KEY, next)
  }, [state])

  useEffect(() => {
    if (staff) localStorage.setItem(STAFF_KEY, JSON.stringify(staff))
    else localStorage.removeItem(STAFF_KEY)
  }, [staff])

  useEffect(() => {
    function pull(raw) {
      if (!raw) return
      try {
        dispatch({ type: "hydrate", state: JSON.parse(raw) })
      } catch {
        /* ignore broken storage */
      }
    }
    function onStorage(event) {
      if (event.key === DATA_KEY) pull(event.newValue)
      if (event.key === STAFF_KEY) {
        setStaff(event.newValue ? JSON.parse(event.newValue) : null)
      }
    }
    const id = setInterval(() => pull(localStorage.getItem(DATA_KEY)), 4000)
    window.addEventListener("storage", onStorage)
    return () => {
      clearInterval(id)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  const api = useMemo(() => {
    const at = () => new Date().toISOString()
    return {
      ...state,
      staff,
      bookToken(fields) {
        const phone = phoneInput(fields.phone)
        const name = fields.name.trim()
        if (name.length < 2) return { ok: false, error: "name" }
        if (phone.length !== 10) return { ok: false, error: "phone" }
        if (!state.doctors.some((d) => d.id === fields.doctorId && d.active)) {
          return { ok: false, error: "doctor" }
        }
        if (!state.clinic.sessions.some((s) => s.id === fields.sessionId)) {
          return { ok: false, error: "session" }
        }
        if (!state.clinic.onlineTokens) return { ok: false, error: "offline" }
        const used = state.tokens.filter((t) => t.date === fields.date && t.status !== "cancelled").length
        if (used >= state.clinic.tokenLimit) return { ok: false, error: "limit" }
        const duplicate = activeToken(state.tokens, phone, fields.doctorId, fields.date)
        if (duplicate) {
          return { ok: false, error: "duplicate", tokenId: duplicate.id }
        }
        const id = uid("t")
        dispatch({
          type: "book",
          ...fields,
          name,
          phone,
          id,
          patientId: uid("p"),
          at: at(),
        })
        return { ok: true, id }
      },
      walkIn(fields) {
        const phone = phoneInput(fields.phone)
        const name = fields.name.trim()
        if (name.length < 2) return { ok: false, error: "name" }
        if (phone.length !== 10) return { ok: false, error: "phone" }
        if (!state.doctors.some((d) => d.id === fields.doctorId && d.active)) {
          return { ok: false, error: "doctor" }
        }
        const id = uid("t")
        dispatch({
          type: "walkin",
          ...fields,
          name,
          phone,
          id,
          patientId: uid("p"),
          at: at(),
        })
        return { ok: true, id }
      },
      cancelToken(id) {
        dispatch({ type: "cancel", id })
      },
      markArrived(id) {
        dispatch({ type: "arrive", id, at: at() })
      },
      markNoShow(id) {
        dispatch({ type: "noshow", id, at: at() })
      },
      holdToken(id) {
        dispatch({ type: "hold", id, at: at() })
      },
      requeue(id) {
        dispatch({ type: "requeue", id })
      },
      nextPatient(doctorId, details = {}) {
        dispatch({
          type: "next",
          doctorId,
          note: details.note || "",
          medicine: details.medicine || "",
          photo: details.photo || "",
          at: at(),
          visitId: uid("v"),
        })
      },
      updateSettings(patch) {
        dispatch({ type: "settings", patch })
      },
      addDoctor(name, opd) {
        if (!name.trim()) return
        dispatch({ type: "addDoctor", id: uid("d"), name, opd })
      },
      toggleDoctor(id) {
        dispatch({ type: "toggleDoctor", id })
      },
      resetDemo() {
        dispatch({ type: "hydrate", state: seed() })
      },
      login(phone, otp) {
        if (otp !== DEMO_OTP) return { ok: false, error: "otp" }
        const found = STAFF.find((s) => s.phone === phoneInput(phone))
        if (!found) return { ok: false, error: "staff" }
        setStaff(found)
        return { ok: true, staff: found }
      },
      logout() {
        setStaff(null)
      },
    }
  }, [state, staff])

  return <ClinicContext.Provider value={api}>{children}</ClinicContext.Provider>
}

export function useClinic() {
  const ctx = useContext(ClinicContext)
  if (!ctx) throw new Error("useClinic must be used inside ClinicProvider")
  return ctx
}
