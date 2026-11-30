import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import PromptInput from './pages/PromptInput'
import Results from './pages/Results'
import History from './pages/History'
import Evaluation from './pages/Evaluation'
import Login from './pages/Login'
import Register from './pages/Register'

export default function App() {
  return (
    <div className="relative min-h-screen text-text-primary selection:bg-prism-500/30 selection:text-white">
      {/* Ambient Prism Refraction Layer */}
      <div className="prism-background" aria-hidden="true" />
      <div className="prism-refraction-secondary" aria-hidden="true" />
      <div className="prism-grid-overlay" aria-hidden="true" />

      {/* Main app content with elevated z-index */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<PromptInput />} />
              <Route path="/results/:id" element={<Results />} />
              <Route path="/history" element={<History />} />
              <Route path="/evaluation" element={<Evaluation />} />
            </Route>
          </Routes>
        </main>
      </div>
    </div>
  )
}
