import {tr} from './shared/i18n/index'
import { useEffect, useState } from 'react'

const system = window.matchMedia('(prefers-color-scheme: dark)')

export default function ThemeToggle() {
  const [preference, setPreference] = useState(document.documentElement.dataset.theme)
  const [systemDark, setSystemDark] = useState(system.matches)
  useEffect(() => {
    const onChange = () => setSystemDark(system.matches)
    system.addEventListener('change', onChange)
    return () => system.removeEventListener('change', onChange)
  }, [])
  const dark = preference ? preference === 'dark' : systemDark
  const action = dark ? tr('Switch to light theme') : tr('Switch to dark theme')

  function toggle() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    setPreference(next)
    try { localStorage.setItem('khutwa.theme', dark ? 'Light' : 'Dark') } catch { /* Keep the choice for this tab. */ }
  }

  return <button className="theme-toggle" onClick={toggle} aria-label={action} title={action}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <path d="M20.6 14.1A8.8 8.8 0 0 1 9.9 3.4 8.8 8.8 0 1 0 20.6 14.1Z"/>}
    </svg>
  </button>
}
