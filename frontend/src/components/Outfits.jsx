import { useState } from 'react'
import { Share2, Shirt, Sparkles, Trash2 } from 'lucide-react'
import { api } from '../api'
import { CATEGORIES, SEASONS, label } from '../constants'
import Board from './Board'
import SeasonChips from './SeasonChips'
import Tile from './Tile'

export default function Outfits({ clothes, outfits, onChange, go }) {
  const [name, setName] = useState('')
  const [picked, setPicked] = useState([]) // item ids, any number per category
  const [season, setSeason] = useState('ANY')
  const [tab, setTab] = useState('ALL')
  const [seasonFilter, setSeasonFilter] = useState('ALL')
  const [error, setError] = useState('')

  const chosen = picked.map((id) => clothes.find((c) => c.id === id)).filter(Boolean)
  const available = tab === 'ALL' ? clothes : clothes.filter((c) => c.category === tab)
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const shown = seasonFilter === 'ALL' ? outfits : outfits.filter((o) => o.season === seasonFilter || o.season === 'ANY')

  async function run(fn) {
    setError('')
    try { await fn(); await onChange() } catch (err) { setError(err.message) }
  }

  async function create(e) {
    e.preventDefault()
    await run(async () => {
      await api.addOutfit(name, picked, season)
      setName(''); setPicked([]); setSeason('ANY')
    })
  }

  const remove = (o) => confirm(`Delete "${o.name}"?`) && run(() => api.deleteOutfit(o.id))

  return (
    <section>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="display">Outfits</h1>
          <p className="muted">Combine as many pieces as you like and save the look for a season.</p>
        </div>
      </div>

      <div className="builder">
        <form className="panel panel--rose stack builder__canvas" onSubmit={create}>
          <h2 className="title">New outfit</h2>
          <Board items={chosen} onRemove={(it) => toggle(it.id)} empty={
            <>
              <span className="board-empty__icon"><Sparkles size={22} /></span>
              <span>Pick pieces on the right and they will land here.</span>
            </>
          } />
          <div className="field">
            <label className="field__label" htmlFor="outfit-name">Name</label>
            <input id="outfit-name" className="input" placeholder="Friday dinner" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="field">
            <span className="field__label">Season</span>
            <SeasonChips value={season} onChange={setSeason} />
          </div>
          {error && <p className="notice notice--error">{error}</p>}
          <button className="btn btn--ink btn--block" disabled={chosen.length === 0}>
            {chosen.length === 0 ? 'Save outfit' : `Save outfit with ${chosen.length} ${chosen.length === 1 ? 'piece' : 'pieces'}`}
          </button>
        </form>

        <div className="panel stack">
          <h2 className="title">Your pieces</h2>
          {clothes.length === 0 ? (
            <div className="stack" style={{ alignItems: 'flex-start' }}>
              <p className="muted">Your wardrobe is empty, so there is nothing to pick yet.</p>
              <button type="button" className="btn btn--ink" onClick={() => go('Wardrobe')}><Shirt size={18} />Add items</button>
            </div>
          ) : (
            <>
              <div className="pills" role="group" aria-label="Category">
                {['ALL', ...CATEGORIES].map((c) => (
                  <button key={c} type="button" className={c === tab ? 'pill pill--on' : 'pill'} aria-pressed={c === tab} onClick={() => setTab(c)}>
                    {c === 'ALL' ? 'All' : label(c)} <span className="pill__count">{c === 'ALL' ? clothes.length : clothes.filter((x) => x.category === c).length}</span>
                  </button>
                ))}
              </div>
              {available.length === 0 && <p className="muted">No pieces in this category yet.</p>}
              <div className="tiles">
                {available.map((c) => <Tile key={c.id} item={c} selected={picked.includes(c.id)} onClick={() => toggle(c.id)} />)}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="section-gap stack">
        <div className="page-head" style={{ marginBottom: 0 }}>
          <h2 className="display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Saved outfits</h2>
          <SeasonChips value={seasonFilter} onChange={setSeasonFilter} withAll />
        </div>
        {shown.length === 0 && <p className="muted">{outfits.length === 0 ? 'No outfits yet. Build your first one above.' : 'No outfits for this season yet.'}</p>}
        <div className="lookbook">
          {shown.map((o) => (
            <article className="look" key={o.id}>
              <div className="look__board"><Board items={o.items} /></div>
              <div className="look__body">
                <div className="row row--between">
                  <h3 className="subtitle">{o.name}</h3>
                  {o.season !== 'ANY' && <span className="tag">{SEASONS[o.season]}</span>}
                </div>
                {o.hidden && <p className="notice notice--error small">A moderator removed this from the community.</p>}
                <div className="look__actions">
                  {!o.hidden && (o.shared
                    ? <button className="btn btn--soft btn--sm" onClick={() => run(() => api.unshareOutfit(o.id))}><Share2 size={15} />Shared. Stop sharing</button>
                    : <button className="btn btn--soft btn--sm" onClick={() => run(() => api.shareOutfit(o.id))}><Share2 size={15} />Share</button>)}
                  <button className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => remove(o)} aria-label={`Delete ${o.name}`}><Trash2 size={15} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
