import { useState } from 'react'
import { Shirt, Sun, Umbrella } from 'lucide-react'
import { api } from '../api'

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      onAuth(await (mode === 'login' ? api.login : api.register)(email, password))
    } catch (err) { setError(err.message) }
    setBusy(false)
  }

  return (
    <main className="shell">
      <div className="topbar" style={{ gridTemplateColumns: '1fr' }}>
        <span className="brand">clothery<i className="brand__dot" /></span>
      </div>
      <div className="auth">
        <div className="auth__copy">
          <h1 className="display display--xl">Dressed for the day, not the guess.</h1>
          <p className="auth__lede">Keep your wardrobe in one place, build outfits for every season and see what suits the weather outside.</p>
          <div className="auth__cards" aria-hidden="true">
            <span className="auth__card auth__card--a"><Shirt size={38} strokeWidth={1.25} /></span>
            <span className="auth__card auth__card--b"><Umbrella size={38} strokeWidth={1.25} /></span>
            <span className="auth__card auth__card--c"><Sun size={38} strokeWidth={1.25} /></span>
          </div>
        </div>

        <form className="auth__form" onSubmit={submit}>
          <div className="segmented" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'segmented__on' : ''} onClick={() => setMode('login')}>Log in</button>
            <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'segmented__on' : ''} onClick={() => setMode('register')}>Create account</button>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="email">Email</label>
            <input id="email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="password">Password</label>
            <input id="password" className="input" type="password" minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                   value={password} onChange={(e) => setPassword(e.target.value)} required />
            {mode === 'register' && <span className="small muted">At least 8 characters.</span>}
          </div>
          {error && <p className="notice notice--error" role="alert">{error}</p>}
          <button className="btn btn--ink btn--block" disabled={busy}>{busy ? 'One moment' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
      </div>
    </main>
  )
}
