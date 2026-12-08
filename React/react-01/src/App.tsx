import { SiteHeader } from './components/SiteHeader'
import { HeroSection } from './components/HeroSection'
import { ProgramSection } from './components/ProgramSection'
import { VenueSection } from './components/VenueSection'
import SiteFooter from './components/SiteFooter'
import './App.css'

export default function App() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <HeroSection />
        <ProgramSection />
        <VenueSection />
      </main>
      <SiteFooter />
    </>
  )
}