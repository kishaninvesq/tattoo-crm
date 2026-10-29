import { useEffect, useState } from "react"
import Appointments from "./Appointments"
import Artists from "./Artists"
import Dashboard from "./Dashboard"
import LeadDetails from "./LeadDetails"
import LeadDetailsV2 from "./LeadDetailsV2"
import Leads from "./Leads"
import RadarDispatch from "./RadarDispatch"
import Tasks from "./Tasks"

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname)

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname)
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  const handleNavigate = (path: string) => {
    const destination = new URL(path, window.location.origin)
    window.history.pushState({}, "", destination)
    setCurrentPath(destination.pathname)
  }

  if (currentPath === "/artist" || currentPath === "/artists") {
    return <Artists onNavigate={handleNavigate} />
  }

  if (currentPath === "/lead-detailsv2") {
    return <LeadDetailsV2 />
  }

  if (currentPath === "/lead-details") {
    return <LeadDetails onNavigate={handleNavigate} />
  }

  if (currentPath === "/leads") {
    return <Leads onNavigate={handleNavigate} />
  }

  if (currentPath === "/appointments") {
    return <Appointments onNavigate={handleNavigate} />
  }

  if (currentPath === "/tasks") {
    return <Tasks onNavigate={handleNavigate} />
  }

  if (currentPath === "/radar") {
    return <RadarDispatch onNavigate={handleNavigate} />
  }

  // Default to Dashboard
  return <Dashboard onNavigate={handleNavigate} />
}
