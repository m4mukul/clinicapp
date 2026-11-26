import { createContext, useContext, useEffect, useMemo, useState } from "react"

const KEY = "clinic-lang"

const en = {
  "home.kicker": "No install. Open the link.",
  "home.lead": "Take a token from home. The waiting-room number updates on your phone.",
  "home.todayNumber": "Today's number",
  "home.bookTitle": "Book a token",
  "home.bookSub": "Phone, tablet, or TV. Nothing to install.",
  "home.bookCta": "Get a number",
  "home.myToken": "My token",
  "home.live": "Live queue",
  "home.haveToken": "Already have a token?",
  "home.phonePh": "Phone number",
  "home.look": "View",
  "home.noToken": "No token found for this number.",
  "home.staff": "Staff login",
  "home.staffSub": "Reception, doctor, owner",
  "home.tv": "Waiting room TV",
  "home.tvSub": "Large number",
  "home.footer": "PWS Coding · phone, tablet, TV",
  "home.share": "Share booking link",
  "home.copied": "Link copied",

  "book.title": "Book a token",
  "book.left": "{left} left · limit {limit} / day",
  "book.doctor": "Doctor",
  "book.day": "Day",
  "book.session": "OPD session",
  "book.name": "Name",
  "book.namePh": "Patient name",
  "book.phone": "Phone",
  "book.phonePh": "10-digit mobile",
  "book.phoneHint": "The token is tied to this number",
  "book.known": "Existing patient: {name}",
  "book.full": "This day's tokens are full. Choose the other day.",
  "book.submit": "Book token",
  "book.closedTitle": "Online tokens are off",
  "book.closedBody": "Numbers are only issued at the clinic today. Please come to reception.",
  "book.back": "Back",
  "book.seeToken": "View token",
  "book.over": "finished",
  "book.liveNow": "in progress",
  "book.share": "Share this booking link",

  "day.today": "Today",
  "day.tomorrow": "Tomorrow",
  "session.morning": "Morning",
  "session.evening": "Evening",

  "error.name": "Enter a name",
  "error.phone": "Enter a 10-digit phone number",
  "error.doctor": "Choose a doctor",
  "error.session": "Choose an OPD session",
  "error.offline": "Online tokens are off",
  "error.limit": "Today's token limit is full",
  "error.duplicate": "This number already has a token",
  "error.otp": "Wrong OTP",
  "error.staff": "This number is not on the staff list",
  "error.photo": "Photo must be under 180 KB",
  "error.time": "Start time must be before end time",

  "confirm.missing": "Token not found",
  "confirm.new": "Book a new token",
  "confirm.cancelled": "Cancelled",
  "confirm.done": "Done",
  "confirm.serving": "It's your turn",
  "confirm.eta": "Estimated time: {time}",
  "confirm.live": "View live queue",
  "confirm.cancelAsk": "Cancel this token?",
  "confirm.cancel": "Cancel token",
  "confirm.print": "Print slip",
  "confirm.whatsapp": "Send on WhatsApp",

  "live.missing": "Token not found",
  "live.home": "Home",
  "live.now": "Now serving",
  "live.yours": "Yours",
  "live.ahead": "{n} ahead",
  "live.next": "You are next",
  "live.comeIn": "Please come in",
  "live.doneTitle": "Done",
  "live.doneBody": "Today's visit is complete",
  "live.cancelTitle": "Cancelled",
  "live.cancelBody": "This token has been cancelled",
  "live.noshowTitle": "No-show",
  "live.noshowBody": "Ask reception for a new token",
  "live.holdTitle": "On hold",
  "live.holdBody": "The doctor has put this token on hold",
  "live.none": "No number is being called right now",
  "live.wait": "~ {n} min",
  "live.eta": "about {time}",
  "live.badge": "Live · updates every 10 sec",
  "live.slip": "Token slip",
  "live.remind": "Remind me before my turn",
  "live.remindOn": "Reminder is on",
  "live.notifiedNow": "It's your turn",
  "live.notifiedSoon": "Your turn is next",
  "live.notifiedBody": "Token #{n}",

  "status.waiting": "Waiting",
  "status.arrived": "Arrived",
  "status.serving": "Now serving",
  "status.hold": "Hold",
  "status.noshow": "No-show",
  "status.done": "Done",
  "status.cancelled": "Cancelled",

  "today.title": "Today's list",
  "today.sub": "{n} patients · no paper register",
  "today.all": "All",
  "today.searchPh": "Name, token, or phone",
  "today.empty": "No tokens in this queue.",
  "today.arrived": "Arrived",
  "today.miss": "No",
  "today.missLong": "No-show",
  "today.back": "Return",
  "today.walkin": "walk-in",

  "walkin.title": "Walk-in",
  "walkin.sub": "Someone who came straight to the clinic joins the same queue.",
  "walkin.doctor": "Doctor",
  "walkin.session": "Session",
  "walkin.name": "Name",
  "walkin.namePh": "New patient",
  "walkin.known": "Existing patient: {name}",
  "walkin.phone": "Phone",
  "walkin.phonePh": "10-digit mobile",
  "walkin.submit": "Create token",
  "walkin.slip": "Walk-in · now in queue",
  "walkin.print": "Print slip",
  "walkin.another": "Another",
  "walkin.list": "Today's list",
  "walkin.whatsapp": "Send on WhatsApp",

  "search.title": "Find a patient",
  "search.sub": "Phone or name. No paper file to hunt for.",
  "search.ph": "Name or phone",
  "search.hint": "Type at least 2 letters, or 3 digits of the phone.",
  "search.none": "No patient found.",
  "search.visit": "visit",
  "search.visits": "visits",
  "search.last": "Last: {date}",
  "search.noVisit": "No visits yet",

  "patient.missing": "Patient not found",
  "patient.back": "Back",
  "patient.visit": "visit",
  "patient.visits": "visits",
  "patient.none": "No previous visits yet.",
  "patient.medicine": "Medicine",
  "patient.child": "child",

  "doctor.now": "Now",
  "doctor.none": "Nobody",
  "doctor.call": "People are waiting. Call the first patient.",
  "doctor.empty": "Today's queue is empty.",
  "doctor.history": "Past history",
  "doctor.notePh": "What happened — save before Next",
  "doctor.medPh": "Medicine / advice",
  "doctor.photo": "Attach photo",
  "doctor.next": "NEXT",
  "doctor.callNext": "Call",
  "doctor.hold": "Hold",
  "doctor.noshow": "No-show",
  "doctor.upcoming": "Next",
  "doctor.noneWaiting": "Nobody waiting.",
  "doctor.holdList": "On hold",
  "doctor.return": "Put back in line",

  "tv.now": "Now serving",
  "tv.none": "No patient inside right now",
  "tv.next": "Next",
  "tv.emptyLine": "Queue empty",
  "tv.soundOn": "Sound on",
  "tv.soundOff": "Sound off",
  "tv.live": "Live",
  "tv.home": "Queue home",

  "report.kicker": "Owner · {name}",
  "report.title": "Daily report",
  "report.patients": "Patients",
  "report.wait": "Avg wait",
  "report.noshow": "No-show",
  "report.week": "7 days",
  "report.download": "Download this month",

  "settings.title": "Settings",
  "settings.sub": "Clinic rules. No developer needed.",
  "settings.clinic": "Clinic name",
  "settings.online": "Online tokens",
  "settings.onlineHint": "When off, patients cannot take a number from the link.",
  "settings.limit": "Token limit / day",
  "settings.timing": "OPD hours",
  "settings.sessionPh": "Session name",
  "settings.doctors": "Doctors",
  "settings.remove": "Remove",
  "settings.restore": "Restore",
  "settings.doctorPh": "Doctor's name",
  "settings.opdPh": "OPD, e.g. Skin",
  "settings.add": "Add",
  "settings.resetAsk": "Restore demo data? Tokens added today will be removed.",
  "settings.reset": "Restore demo data",

  "login.kicker": "Staff",
  "login.title": "Login",
  "login.sub": "Mobile number and OTP. Each role only sees their own work.",
  "login.mobile": "Mobile",
  "login.mobilePh": "10-digit mobile",
  "login.otp": "OTP",
  "login.submit": "Login",
  "login.demo": "Demo · OTP {otp}",

  "role.reception": "Reception",
  "role.doctor": "Doctor",
  "role.malik": "Owner",
  "role.staff": "Staff",

  "nav.today": "Today's list",
  "nav.walkin": "Walk-in",
  "nav.search": "Search",
  "nav.doctor": "Next patient",
  "nav.report": "Report",
  "nav.settings": "Settings",

  "common.queue": "Queue",
  "common.logout": "Logout",
  "common.token": "Your token",
  "common.opd": "OPD",
  "common.min": "{n}m",

  "wa.confirm": "{clinic}: your token is #{n}. {opd}. Estimated time: {time}.",
  "share.text": "Book a token at {clinic}: {url}",
}

const hi = {
  "home.kicker": "इंस्टॉल नहीं। लिंक खोलें।",
  "home.lead": "घर से टोकन लें। वेटिंग रूम का नंबर फ़ोन पर अपने आप बदलता है।",
  "home.todayNumber": "आज का नंबर",
  "home.bookTitle": "टोकन लें",
  "home.bookSub": "फ़ोन, टैबलेट या टीवी। कुछ इंस्टॉल नहीं करना।",
  "home.bookCta": "नंबर लें",
  "home.myToken": "मेरा टोकन",
  "home.live": "लाइव कतार",
  "home.haveToken": "पहले से टोकन है?",
  "home.phonePh": "फ़ोन नंबर",
  "home.look": "देखें",
  "home.noToken": "इस नंबर पर कोई टोकन नहीं मिला।",
  "home.staff": "स्टाफ लॉगिन",
  "home.staffSub": "रिसेप्शन, डॉक्टर, मालिक",
  "home.tv": "वेटिंग रूम टीवी",
  "home.tvSub": "बड़ा नंबर",
  "home.footer": "PWS Coding · फ़ोन, टैबलेट, टीवी",
  "home.share": "बुकिंग लिंक शेयर करें",
  "home.copied": "लिंक कॉपी हो गया",

  "book.title": "टोकन लें",
  "book.left": "{left} बचे · सीमा {limit} / दिन",
  "book.doctor": "डॉक्टर",
  "book.day": "दिन",
  "book.session": "ओपीडी सत्र",
  "book.name": "नाम",
  "book.namePh": "मरीज का नाम",
  "book.phone": "फ़ोन",
  "book.phonePh": "10 अंकों का मोबाइल",
  "book.phoneHint": "टोकन इसी नंबर से जुड़ता है",
  "book.known": "पुराने मरीज: {name}",
  "book.full": "इस दिन के टोकन पूरे हो गए। दूसरा दिन चुनें।",
  "book.submit": "टोकन लें",
  "book.closedTitle": "ऑनलाइन टोकन बंद है",
  "book.closedBody": "आज नंबर केवल क्लिनिक में मिलेगा। रिसेप्शन पर आएँ।",
  "book.back": "वापस",
  "book.seeToken": "टोकन देखें",
  "book.over": "समाप्त",
  "book.liveNow": "चल रहा है",
  "book.share": "यह बुकिंग लिंक शेयर करें",

  "day.today": "आज",
  "day.tomorrow": "कल",
  "session.morning": "सुबह",
  "session.evening": "शाम",

  "error.name": "नाम लिखें",
  "error.phone": "10 अंकों का फ़ोन नंबर लिखें",
  "error.doctor": "डॉक्टर चुनें",
  "error.session": "ओपीडी सत्र चुनें",
  "error.offline": "ऑनलाइन टोकन बंद है",
  "error.limit": "आज की टोकन सीमा पूरी हो गई",
  "error.duplicate": "इस नंबर पर टोकन पहले से है",
  "error.otp": "OTP गलत है",
  "error.staff": "यह नंबर स्टाफ सूची में नहीं है",
  "error.photo": "फ़ोटो 180 KB से छोटी हो",
  "error.time": "शुरुआत का समय अंत से पहले होना चाहिए",

  "confirm.missing": "टोकन नहीं मिला",
  "confirm.new": "नया टोकन लें",
  "confirm.cancelled": "रद्द हो गया",
  "confirm.done": "हो गया",
  "confirm.serving": "अब आपकी बारी है",
  "confirm.eta": "अनुमानित समय: {time}",
  "confirm.live": "लाइव कतार देखें",
  "confirm.cancelAsk": "यह टोकन रद्द करें?",
  "confirm.cancel": "टोकन रद्द करें",
  "confirm.print": "स्लिप प्रिंट करें",
  "confirm.whatsapp": "WhatsApp पर भेजें",

  "live.missing": "टोकन नहीं मिला",
  "live.home": "होम",
  "live.now": "अभी चल रहा है",
  "live.yours": "आपका",
  "live.ahead": "{n} आगे",
  "live.next": "आप अगले हैं",
  "live.comeIn": "अंदर आइए",
  "live.doneTitle": "हो गया",
  "live.doneBody": "आज की विज़िट पूरी हो गई",
  "live.cancelTitle": "रद्द",
  "live.cancelBody": "यह टोकन रद्द हो चुका है",
  "live.noshowTitle": "नहीं आए",
  "live.noshowBody": "रिसेप्शन से नया टोकन लें",
  "live.holdTitle": "होल्ड पर",
  "live.holdBody": "डॉक्टर ने इस टोकन को होल्ड पर रखा है",
  "live.none": "अभी कोई नंबर नहीं चल रहा",
  "live.wait": "~ {n} मिनट",
  "live.eta": "लगभग {time}",
  "live.badge": "लाइव · हर 10 सेकंड में अपडेट",
  "live.slip": "टोकन स्लिप",
  "live.remind": "बारी से पहले याद दिलाएँ",
  "live.remindOn": "याद दिलाना चालू है",
  "live.notifiedNow": "अब आपकी बारी है",
  "live.notifiedSoon": "आप अगले हैं",
  "live.notifiedBody": "टोकन #{n}",

  "status.waiting": "प्रतीक्षा",
  "status.arrived": "आ गए",
  "status.serving": "चल रहा है",
  "status.hold": "होल्ड",
  "status.noshow": "नहीं आए",
  "status.done": "हो गया",
  "status.cancelled": "रद्द",

  "today.title": "आज की सूची",
  "today.sub": "{n} मरीज · रजिस्टर की ज़रूरत नहीं",
  "today.all": "सभी",
  "today.searchPh": "नाम, टोकन या फ़ोन",
  "today.empty": "इस कतार में कोई टोकन नहीं।",
  "today.arrived": "आ गए",
  "today.miss": "नहीं",
  "today.missLong": "नहीं आए",
  "today.back": "वापस",
  "today.walkin": "वॉक-इन",

  "walkin.title": "वॉक-इन",
  "walkin.sub": "जो सीधे क्लिनिक आए, वे भी उसी कतार में जुड़ते हैं।",
  "walkin.doctor": "डॉक्टर",
  "walkin.session": "सत्र",
  "walkin.name": "नाम",
  "walkin.namePh": "नया मरीज",
  "walkin.known": "पुराने मरीज: {name}",
  "walkin.phone": "फ़ोन",
  "walkin.phonePh": "10 अंकों का मोबाइल",
  "walkin.submit": "टोकन बनाएँ",
  "walkin.slip": "वॉक-इन · अब कतार में",
  "walkin.print": "स्लिप प्रिंट करें",
  "walkin.another": "एक और",
  "walkin.list": "आज की सूची",
  "walkin.whatsapp": "WhatsApp पर भेजें",

  "search.title": "मरीज खोजें",
  "search.sub": "फ़ोन या नाम। पुरानी फ़ाइल नहीं ढूँढनी।",
  "search.ph": "नाम या फ़ोन",
  "search.hint": "कम से कम 2 अक्षर, या फ़ोन के 3 अंक।",
  "search.none": "कोई मरीज नहीं मिला।",
  "search.visit": "विज़िट",
  "search.visits": "विज़िट",
  "search.last": "आखिरी: {date}",
  "search.noVisit": "कोई विज़िट नहीं",

  "patient.missing": "मरीज नहीं मिला",
  "patient.back": "वापस",
  "patient.visit": "विज़िट",
  "patient.visits": "विज़िट",
  "patient.none": "अभी कोई पुरानी विज़िट नहीं।",
  "patient.medicine": "दवा",
  "patient.child": "बच्चा",

  "doctor.now": "अभी",
  "doctor.none": "कोई नहीं",
  "doctor.call": "कतार में लोग हैं। पहले मरीज को बुलाएँ।",
  "doctor.empty": "आज की कतार खाली है।",
  "doctor.history": "पुराना इतिहास",
  "doctor.notePh": "क्या हुआ — अगले से पहले लिखें",
  "doctor.medPh": "दवा / सलाह",
  "doctor.photo": "फ़ोटो जोड़ें",
  "doctor.next": "अगला",
  "doctor.callNext": "बुलाएँ",
  "doctor.hold": "होल्ड",
  "doctor.noshow": "नहीं आए",
  "doctor.upcoming": "अगले",
  "doctor.noneWaiting": "कोई प्रतीक्षा में नहीं।",
  "doctor.holdList": "होल्ड पर",
  "doctor.return": "कतार में लाएँ",

  "tv.now": "अभी चल रहा है",
  "tv.none": "अभी कोई मरीज अंदर नहीं",
  "tv.next": "अगले",
  "tv.emptyLine": "कतार खाली",
  "tv.soundOn": "आवाज़ चालू",
  "tv.soundOff": "आवाज़ बंद",
  "tv.live": "लाइव",
  "tv.home": "कतार होम",

  "report.kicker": "मालिक · {name}",
  "report.title": "आज की रिपोर्ट",
  "report.patients": "मरीज",
  "report.wait": "औसत प्रतीक्षा",
  "report.noshow": "नहीं आए",
  "report.week": "7 दिन",
  "report.download": "इस महीने की रिपोर्ट डाउनलोड करें",

  "settings.title": "सेटिंग्स",
  "settings.sub": "क्लिनिक के नियम। डेवलपर की ज़रूरत नहीं।",
  "settings.clinic": "क्लिनिक का नाम",
  "settings.online": "ऑनलाइन टोकन",
  "settings.onlineHint": "बंद होने पर मरीज लिंक से नंबर नहीं ले सकते।",
  "settings.limit": "टोकन सीमा / दिन",
  "settings.timing": "ओपीडी समय",
  "settings.sessionPh": "सत्र का नाम",
  "settings.doctors": "डॉक्टर",
  "settings.remove": "हटाएँ",
  "settings.restore": "वापस लाएँ",
  "settings.doctorPh": "डॉक्टर का नाम",
  "settings.opdPh": "ओपीडी, जैसे स्किन",
  "settings.add": "जोड़ें",
  "settings.resetAsk": "डेमो डेटा वापस लाएँ? आज जोड़े गए टोकन हट जाएँगे।",
  "settings.reset": "डेमो डेटा वापस लाएँ",

  "login.kicker": "स्टाफ",
  "login.title": "लॉगिन",
  "login.sub": "मोबाइल नंबर और OTP। हर भूमिका को केवल अपना काम दिखेगा।",
  "login.mobile": "मोबाइल",
  "login.mobilePh": "10 अंकों का मोबाइल",
  "login.otp": "OTP",
  "login.submit": "लॉगिन",
  "login.demo": "डेमो · OTP {otp}",

  "role.reception": "रिसेप्शन",
  "role.doctor": "डॉक्टर",
  "role.malik": "मालिक",
  "role.staff": "स्टाफ",

  "nav.today": "आज की सूची",
  "nav.walkin": "वॉक-इन",
  "nav.search": "खोज",
  "nav.doctor": "अगला मरीज",
  "nav.report": "रिपोर्ट",
  "nav.settings": "सेटिंग्स",

  "common.queue": "कतार",
  "common.logout": "लॉग आउट",
  "common.token": "आपका टोकन",
  "common.opd": "ओपीडी",
  "common.min": "{n} मि",

  "wa.confirm": "{clinic}: आपका टोकन #{n} है। {opd}। अनुमानित समय: {time}।",
  "share.text": "{clinic} का टोकन यहाँ लें: {url}",
}

const DICT = { en, hi }

export function translate(lang, key, vars) {
  const str = DICT[lang]?.[key] || DICT.en[key] || key
  if (!vars) return str
  return str.replace(/\{(\w+)\}/g, (_, name) => (vars[name] == null ? "" : String(vars[name])))
}

export function localized(value, lang) {
  if (value == null || value === "") return ""
  if (typeof value === "string") return value
  return value[lang] || value.en || value.hi || ""
}

const OPD = {
  "General OPD": { en: "General OPD", hi: "जनरल ओपीडी" },
  "Child OPD": { en: "Child OPD", hi: "बाल ओपीडी" },
}

export function opdName(opd, lang) {
  if (!opd) return ""
  return OPD[opd]?.[lang] || opd
}

export function sessionTitle(session, lang) {
  if (!session) return ""
  const custom = (session.label || "").trim()
  if (!custom || custom === "Subah" || custom === "Shaam" || custom === "Morning" || custom === "Evening") {
    return translate(lang, `session.${session.id}`)
  }
  return custom
}

export async function shareLink(text, url) {
  if (navigator.share) {
    try {
      await navigator.share({ text, url })
      return "shared"
    } catch (err) {
      if (err?.name === "AbortError") return "abort"
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    return "copied"
  } catch {
    return "fail"
  }
}

export function whatsAppUrl(phone, text) {
  return `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`
}

const LangContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem(KEY)
    return saved === "hi" ? "hi" : "en"
  })

  useEffect(() => {
    document.documentElement.lang = lang === "hi" ? "hi" : "en"
    localStorage.setItem(KEY, lang)
  }, [lang])

  const value = useMemo(
    () => ({
      lang,
      setLang: setLangState,
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useI18n() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error("useI18n must be used inside LanguageProvider")
  return ctx
}

export function LangToggle({ tone = "paper" }) {
  const { lang, setLang } = useI18n()
  const idle = tone === "dark" ? "text-white/55" : "text-ink/45"
  const on = tone === "dark" ? "bg-white text-[#0c1614]" : "bg-ink text-paper"
  return (
    <div className={`inline-flex rounded-full p-0.5 ${tone === "dark" ? "bg-white/10" : "bg-sand"}`} role="group" aria-label="Language">
      {[
        ["en", "EN"],
        ["hi", "हि"],
      ].map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={lang === id}
          onClick={() => setLang(id)}
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${lang === id ? on : idle}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
