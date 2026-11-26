import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App.jsx"
import { LanguageProvider } from "./lib/i18n.jsx"
import { ClinicProvider } from "./lib/store.jsx"
import "./index.css"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <ClinicProvider>
          <App />
        </ClinicProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
)
