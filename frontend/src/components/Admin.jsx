import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import Board from './Board'

/** Moderator panel: review reported outfits and manage users. */
export default function Admin() {
  const [reports, setReports] = useState([])
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [r, u] = await Promise.all([api.adminReports(), api.adminUsers()])
      setReports(r); setUsers(u)
    } catch (e) { setError(e.message) }
  }, [])
  useEffect(() => { load() }, [load])

  async function act(fn, confirmText) {
    if (confirmText && !confirm(confirmText)) return
    setError('')
    try { await fn(); await load() } catch (e) { setError(e.message) }
  }

  const blocked = users.filter((u) => u.blocked).length

  return (
    <section>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="display">Moderation</h1>
          <p className="muted">Review reports, keep the community tidy and manage accounts.</p>
        </div>
      </div>
      {error && <p className="notice notice--error" style={{ marginBottom: 16 }}>{error}</p>}

      <div className="bento" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: 8 }}>
        <div className="panel panel--rose"><div className="stat"><span className="stat__n">{reports.length}</span><span>open {reports.length === 1 ? 'report' : 'reports'}</span></div></div>
        <div className="panel"><div className="stat"><span className="stat__n">{users.length}</span><span>accounts</span></div></div>
        <div className="panel panel--iris"><div className="stat"><span className="stat__n">{blocked}</span><span>blocked</span></div></div>
      </div>

      <div className="section-gap stack">
        <h2 className="title">Reported outfits</h2>
        {reports.length === 0 && <p className="muted">No open reports. Nothing needs your attention.</p>}
        <div className="lookbook">
          {reports.map((r) => (
            <article className="look" key={r.id}>
              <div className="look__board"><Board items={r.items} /></div>
              <div className="look__body">
                <h3 className="subtitle">{r.outfitName}</h3>
                <p className="small muted">Shared by {r.author.split('@')[0]}</p>
                <p className="panel panel--paper small" style={{ padding: 12 }}>{r.reason || 'No reason given'}<br /><span className="muted">Reported by {r.reporter.split('@')[0]}</span></p>
                <div className="look__actions">
                  <button className="btn btn--ghost btn--sm" onClick={() => act(() => api.dismissReport(r.id))}>Dismiss</button>
                  <button className="btn btn--ink btn--sm" onClick={() => act(() => api.hideOutfit(r.outfitId), 'Remove this outfit from the community?')}>Remove outfit</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="section-gap stack">
        <h2 className="title">Accounts</h2>
        <div className="panel panel--paper table__scroll">
          <table className="table">
            <thead><tr><th>Account</th><th>Role</th><th>Items</th><th>Outfits</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className={u.blocked ? 'is-blocked' : ''}>
                  <td><span className="table__user"><span className="avatar avatar--sm">{u.email[0].toUpperCase()}</span>{u.email}{u.blocked && <span className="tag">Blocked</span>}</span></td>
                  <td>{u.role === 'ADMIN' ? <span className="tag tag--iris">Moderator</span> : 'Member'}</td>
                  <td>{u.items}</td>
                  <td>{u.outfits}</td>
                  <td style={{ textAlign: 'right' }}>
                    {u.role !== 'ADMIN' && (u.blocked
                      ? <button className="btn btn--soft btn--sm" onClick={() => act(() => api.unblockUser(u.id))}>Unblock</button>
                      : <button className="btn btn--ghost btn--sm" onClick={() => act(() => api.blockUser(u.id), `Block ${u.email}? They will be signed out and their outfits leave the community.`)}>Block</button>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
