import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { useThemeStore } from "@/store"

// Apply the persisted/system theme before the first paint to avoid flashing.
useThemeStore.getState()._applyTheme()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
