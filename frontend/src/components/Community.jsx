import { useCallback, useEffect, useState } from 'react'
import { Flag, Trash2 } from 'lucide-react'
import { api } from '../api'
import { SEASONS } from '../constants'
import Board from './Board'
import SeasonChips from './SeasonChips'

export default function Community({ isAdmin }) {
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [season, setSeason] = useState('ALL')

  const load = useCallback(() => { api.community().then(setPosts).catch((e) => setError(e.message)) }, [])
  useEffect(() => { load() }, [load])

  async function report(post) {
    const reason = prompt('What is wrong with this outfit? (optional)')
    if (reason === null) return
    try { await api.report(post.id, reason); setNotice('Report sent. A moderator will review it.') } catch (e) { setError(e.message) }
  }

  async function remove(post) {
    if (!confirm(`Remove "${post.name}" from the community?`)) return
    try { await api.hideOutfit(post.id); load() } catch (e) { setError(e.message) }
  }

  const shown = (posts || []).filter((p) => season === 'ALL' || p.season === season || p.season === 'ANY')

  return (
    <section>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="display">Community</h1>
          <p className="muted">Outfits other people chose to share. Share yours from the Outfits page.</p>
        </div>
        <SeasonChips value={season} onChange={setSeason} withAll />
      </div>
      {error && <p className="notice notice--error" style={{ marginBottom: 16 }}>{error}</p>}
      {notice && <p className="notice" style={{ marginBottom: 16 }}>{notice}</p>}
      {posts && shown.length === 0 && <div className="empty"><h2 className="title">Nothing shared yet</h2><p className="muted">Be the first. Open Outfits and press Share on a look you like.</p></div>}
      <div className="lookbook">
        {shown.map((p) => (
          <article className="look" key={p.id}>
            <div className="look__board"><Board items={p.items} /></div>
            <div className="look__body">
              <div className="row row--between">
                <h3 className="subtitle">{p.name}</h3>
                {p.season !== 'ANY' && <span className="tag">{SEASONS[p.season]}</span>}
              </div>
              <div className="look__actions">
                <span className="author"><span className="avatar avatar--sm">{(p.mine ? 'you' : p.author)[0].toUpperCase()}</span>{p.mine ? 'You' : p.author}</span>
                <span className="row" style={{ gap: 6 }}>
                  {!p.mine && <button className="btn btn--ghost btn--sm" onClick={() => report(p)}><Flag size={15} />Report</button>}
                  {isAdmin && <button className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => remove(p)} aria-label={`Remove ${p.name}`}><Trash2 size={15} /></button>}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
