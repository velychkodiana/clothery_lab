import { useCallback, useEffect, useState } from 'react'
import { LogOut } from 'lucide-react'
import { api } from './api'
import Auth from './components/Auth'
import Today from './components/Today'
import Wardrobe from './components/Wardrobe'
import Outfits from './components/Outfits'
import Community from './components/Community'
import Admin from './components/Admin'

const TABS = ['Today', 'Wardrobe', 'Outfits', 'Community']

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [tab, setTab] = useState(() => localStorage.getItem('tab') || 'Today')
  const [clothes, setClothes] = useState([])
  const [outfits, setOutfits] = useState([])
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    try {
      const [c, o] = await Promise.all([api.clothes(), api.outfits()])
      setClothes(c)
      setOutfits(o)
    } catch (e) { setError(e.message) }
  }, [])

  useEffect(() => { if (user) reload() }, [user, reload])
  useEffect(() => { localStorage.setItem('tab', tab) }, [tab])

  function onAuth(res) {
    localStorage.setItem('token', res.token)
    localStorage.setItem('user', JSON.stringify({ email: res.email, role: res.role }))
    setUser({ email: res.email, role: res.role })
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null); setClothes([]); setOutfits([])
  }

  if (!user) return <Auth onAuth={onAuth} />
  const isAdmin = user.role === 'ADMIN'
  const tabs = isAdmin ? [...TABS, 'Admin'] : TABS
  const current = tabs.includes(tab) ? tab : 'Today'

  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">clothery<i className="brand__dot" /></span>
        <nav className="nav" aria-label="Main">
          {tabs.map((t) => (
            <button key={t} className={t === current ? 'nav__item nav__item--on' : 'nav__item'} aria-current={t === current ? 'page' : undefined} onClick={() => setTab(t)}>
              {t === 'Admin' ? 'Moderation' : t}
            </button>
          ))}
        </nav>
        <div className="account">
          <span className="avatar" aria-hidden="true">{user.email[0].toUpperCase()}</span>
          <span className="account__mail">{user.email}</span>
          <button className="icon-btn" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
        </div>
      </header>

      {error && <p className="notice notice--error" style={{ marginBottom: 20 }} role="alert">{error}</p>}
      <main>
        {current === 'Today' && <Today clothes={clothes} outfits={outfits} onSaved={reload} go={setTab} />}
        {current === 'Wardrobe' && <Wardrobe clothes={clothes} onChange={reload} />}
        {current === 'Outfits' && <Outfits clothes={clothes} outfits={outfits} onChange={reload} go={setTab} />}
        {current === 'Community' && <Community isAdmin={isAdmin} />}
        {current === 'Admin' && isAdmin && <Admin />}
      </main>
    </div>
  )
}
