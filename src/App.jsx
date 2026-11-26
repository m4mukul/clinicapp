import { useEffect } from "react"
import { Navigate, Route, Routes, useLocation } from "react-router-dom"
import { Guard } from "./components/ui"
import Book from "./pages/Book"
import Confirm from "./pages/Confirm"
import Doctor from "./pages/Doctor"
import Home from "./pages/Home"
import Live from "./pages/Live"
import Login from "./pages/Login"
import Patient from "./pages/Patient"
import Report from "./pages/Report"
import Search from "./pages/Search"
import Settings from "./pages/Settings"
import Today from "./pages/Today"
import Tv from "./pages/Tv"
import WalkIn from "./pages/WalkIn"

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/book" element={<Book />} />
        <Route path="/token/:id" element={<Confirm />} />
        <Route path="/queue/:id" element={<Live />} />
        <Route path="/login" element={<Login />} />
        <Route path="/tv" element={<Tv />} />
        <Route
          path="/reception"
          element={
            <Guard roles={["reception"]}>
              <Today />
            </Guard>
          }
        />
        <Route
          path="/walk-in"
          element={
            <Guard roles={["reception"]}>
              <WalkIn />
            </Guard>
          }
        />
        <Route
          path="/search"
          element={
            <Guard roles={["reception"]}>
              <Search />
            </Guard>
          }
        />
        <Route
          path="/patient/:id"
          element={
            <Guard roles={["reception", "doctor"]}>
              <Patient />
            </Guard>
          }
        />
        <Route
          path="/doctor"
          element={
            <Guard roles={["doctor"]}>
              <Doctor />
            </Guard>
          }
        />
        <Route
          path="/report"
          element={
            <Guard roles={["malik"]}>
              <Report />
            </Guard>
          }
        />
        <Route
          path="/settings"
          element={
            <Guard roles={["malik"]}>
              <Settings />
            </Guard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
