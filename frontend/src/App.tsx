import { NavLink, Navigate, Route, Routes } from 'react-router-dom'

import DashboardPage from './pages/DashboardPage'
import HighlighterPage from './pages/HighlighterPage'
import ProfilePage from './pages/ProfilePage'
import TrackingPage from './pages/TrackingPage'

const tabs = [
  { to: '/dashboard', label: '대시보드' },
  { to: '/profile', label: '리스크 프로필' },
  { to: '/tracking', label: '납입·보장' },
  { to: '/highlighter', label: '약관 형광펜' },
]

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-light text-lg">
              💊
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-ink">보약</p>
              <p className="text-[11px] text-slate-400">내 보험 건강검진</p>
            </div>
          </div>

          <nav className="flex gap-1 rounded-full bg-slate-100 p-1">
            {tabs.map((t) => (
              <NavLink
                key={t.to}
                to={t.to}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-white text-brand shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`
                }
              >
                {t.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/highlighter" element={<HighlighterPage />} />
        </Routes>
      </main>
    </div>
  )
}
