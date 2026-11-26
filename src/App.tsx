import { useEffect, useState } from "react"
import Appointments from "./Appointments"
import Artists from "./Artists"
import ContractDetail from "./Contracts/ContractDetail"
import ContractsListing from "./Contracts/ContractsListing"
import CreateContract from "./Contracts/CreateContract"
import Dashboard from "./Dashboard"
import LeadDetails from "./LeadDetails"
import LeadDetailsV2 from "./LeadDetailsV2"
import Leads from "./Leads"
import RadarDispatch from "./RadarDispatch"
import Tasks from "./Tasks"

export default function App() {
  const [currentPath, setCurrentPath] = useState(
    window.location.pathname + window.location.search,
  )

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname + window.location.search)
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  const handleNavigate = (path: string) => {
    const destination = new URL(path, window.location.origin)
    window.history.pushState({}, "", destination)
    setCurrentPath(destination.pathname + destination.search)
  }

  if (currentPath.startsWith("/contracts/new")) {
    return <CreateContract onNavigate={handleNavigate} />
  }

  if (currentPath.startsWith("/contracts/")) {
    const raw = currentPath.slice("/contracts/".length)
    const [pathPart, searchPart] = raw.split("?")
    const contractNumber = decodeURIComponent(pathPart)
    const searchParams = new URLSearchParams(searchPart || window.location.search)
    const initialTab = searchParams.get("tab") || undefined
    return (
      <ContractDetail
        contractNumber={contractNumber || undefined}
        initialTab={initialTab}
        onNavigate={handleNavigate}
      />
    )
  }

  if (currentPath === "/contracts" || currentPath.startsWith("/contracts?")) {
    return <ContractsListing onNavigate={handleNavigate} />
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
