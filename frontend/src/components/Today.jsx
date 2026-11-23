import { useEffect, useState } from 'react'
import { MapPin, Search, Shirt, Shuffle, Plus } from 'lucide-react'
import { api } from '../api'
import { findCity, getWeather, headlineFor } from '../weather'
import { suggestOutfit, fitsWeather } from '../suggest'
import { SEASONS, label } from '../constants'
import Board from './Board'

export default function Today({ clothes, outfits, onSaved, go }) {
  const [place, setPlace] = useState(() => JSON.parse(localStorage.getItem('place') || 'null'))
  const [cityInput, setCityInput] = useState(place?.name || 'Kyiv')
  const [weather, setWeather] = useState(null)
  const [pick, setPick] = useState(null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  // first visit: look up the default city
  useEffect(() => { if (!place) search('Kyiv') }, []) // eslint-disable-line

  useEffect(() => {
    if (!place) return
    getWeather(place).then((w) => { setWeather(w); setError('') }).catch((e) => setError(e.message))
  }, [place])

  useEffect(() => {
    if (weather) { setPick(suggestOutfit(clothes, weather)); setSaved(false) }
  }, [weather, clothes])

  async function search(name) {
    setError('')
    try {
      const p = await findCity(name)
      localStorage.setItem('place', JSON.stringify(p))
      setPlace(p); setCityInput(p.name)
    } catch (e) { setError(e.message) }
  }

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { name: 'My location', lat: pos.coords.latitude, lon: pos.coords.longitude }
        localStorage.setItem('place', JSON.stringify(p)); setPlace(p); setCityInput('My location')
      },
      () => setError('Could not get your location. Check the browser permission.'),
    )
  }

  async function save() {
    const name = `${place.name}, ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
    try { await api.addOutfit(name, pick.items.map((i) => i.id)); setSaved(true); onSaved() } catch (e) { setError(e.message) }
  }

  const fitting = weather ? outfits.filter((o) => fitsWeather(o, weather.temp)).slice(0, 3) : []
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <section>
      <div className="hero">
        <div className="hero__copy">
          <h1 className="display display--xl">{weather ? headlineFor(weather) : error ? 'No weather for now.' : 'Checking the sky.'}</h1>

          <div className="hero__facts">
            <span className="tag">{today}</span>
            {weather && <>
              <span className="tag">{place.name}</span>
              <span className="tag">{weather.label}</span>
              <span className="tag">Feels like {weather.temp}°</span>
              <span className="tag">Wind {weather.wind} km/h</span>
            </>}
            {pick?.tips.map((t) => <span className="tag tag--iris" key={t}>{t}</span>)}
          </div>

          <form className="locate" onSubmit={(e) => { e.preventDefault(); search(cityInput) }}>
            <div className="search">
              <Search size={18} />
              <input className="input" aria-label="City" placeholder="Search a city" value={cityInput} onChange={(e) => setCityInput(e.target.value)} />
            </div>
            <button type="button" className="icon-btn" onClick={useMyLocation} aria-label="Use my location"><MapPin size={18} /></button>
          </form>
          {error && <p className="notice notice--error" role="alert">{error}</p>}
        </div>

        <div className="stage-wrap">
          <div className="stage">
            <div className="stage__back" />
            <div className="stage__card">
              {pick && pick.items.length > 0 ? (
                <Board items={pick.items} />
              ) : (
                <div className="stage__empty">
                  <Shirt size={34} strokeWidth={1.25} />
                  <p>{clothes.length === 0 ? 'Add a few pieces and today’s look appears here.' : 'Waiting for the forecast.'}</p>
                </div>
              )}
            </div>
          </div>
          {pick && pick.items.length > 0 ? (
            <div className="stage-actions">
              <button className="icon-btn" onClick={() => setPick(suggestOutfit(clothes, weather))} aria-label="Show another look"><Shuffle size={18} /></button>
              <button className="btn btn--ink" onClick={save} disabled={saved}>{saved ? 'Saved to Outfits' : 'Save as outfit'}</button>
            </div>
          ) : clothes.length === 0 && (
            <button className="btn btn--ink" onClick={() => go('Wardrobe')}><Plus size={18} />Add items</button>
          )}
          {pick && pick.missing.length > 0 && clothes.length > 0 && (
            <p className="small muted" style={{ textAlign: 'center', maxWidth: 300 }}>Your wardrobe has no {pick.missing.map((m) => label(m).toLowerCase()).join(' or ')} yet, so today’s look skips it.</p>
          )}
        </div>
      </div>

      <div className="bento section-gap">
        <div className="panel stack">
          <div className="temp">{weather ? `${weather.real}°` : '--'}</div>
          <p className="subtitle">{weather ? `${weather.label} in ${place.name}` : 'Weather will show up here.'}</p>
          {weather && <p className="muted">It feels like {weather.temp}° with wind at {weather.wind} km/h.</p>}
        </div>
        <div className="panel panel--rose stack">
          <div className="stat"><span className="stat__n">{clothes.length}</span><span>{clothes.length === 1 ? 'piece' : 'pieces'} in your wardrobe</span></div>
          <div className="stat"><span className="stat__n">{outfits.length}</span><span>saved {outfits.length === 1 ? 'outfit' : 'outfits'}</span></div>
          <div className="row row--wrap">
            <button className="btn btn--ink btn--sm" onClick={() => go('Wardrobe')}>Open wardrobe</button>
            <button className="btn btn--ghost btn--sm" onClick={() => go('Outfits')}>Build an outfit</button>
          </div>
        </div>
      </div>

      {fitting.length > 0 && (
        <div className="section-gap stack">
          <h2 className="title">From your outfits for this weather</h2>
          <div className="lookbook">
            {fitting.map((o) => (
              <article className="look" key={o.id}>
                <div className="look__board"><Board items={o.items} /></div>
                <div className="look__body">
                  <div className="row row--between">
                    <h3 className="subtitle">{o.name}</h3>
                    {o.season !== 'ANY' && <span className="tag">{SEASONS[o.season]}</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
