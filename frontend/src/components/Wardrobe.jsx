import { useState } from 'react'
import { Plus, Search, Shirt } from 'lucide-react'
import { api } from '../api'
import { CATEGORIES, label } from '../constants'
import ClothingCard from './ClothingCard'
import ItemForm from './ItemForm'
import Modal from './Modal'

export default function Wardrobe({ clothes, onChange }) {
  const [filter, setFilter] = useState('ALL')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null) // null = closed, 'new' = add, item = edit
  const [error, setError] = useState('')

  const q = query.trim().toLowerCase()
  const shown = clothes
    .filter((c) => filter === 'ALL' || c.category === filter)
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (c.color || '').toLowerCase().includes(q))

  async function save(data) {
    if (editing === 'new') await api.addClothing(data)
    else await api.updateClothing(editing.id, data)
    setEditing(null)
    await onChange()
  }

  async function remove(item) {
    if (!confirm(`Delete "${item.name}"? It will also be removed from your outfits.`)) return
    try { await api.deleteClothing(item.id); await onChange() } catch (err) { setError(err.message) }
  }

  return (
    <section>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="display">Wardrobe</h1>
          <p className="muted">{clothes.length === 0 ? 'Nothing here yet.' : `${clothes.length} ${clothes.length === 1 ? 'piece' : 'pieces'} you can mix and match.`}</p>
        </div>
        <button className="btn btn--ink" onClick={() => setEditing('new')}><Plus size={18} />Add item</button>
      </div>

      {clothes.length > 0 && (
        <div className="toolbar">
          <div className="pills" role="group" aria-label="Category">
            {['ALL', ...CATEGORIES].map((c) => {
              const count = c === 'ALL' ? clothes.length : clothes.filter((x) => x.category === c).length
              return (
                <button key={c} className={c === filter ? 'pill pill--on' : 'pill'} aria-pressed={c === filter} onClick={() => setFilter(c)}>
                  {c === 'ALL' ? 'All' : label(c)} <span className="pill__count">{count}</span>
                </button>
              )
            })}
          </div>
          <div className="search toolbar__grow">
            <Search size={18} />
            <input className="input" type="search" placeholder="Search by name or colour" aria-label="Search wardrobe" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
      )}
      {error && <p className="notice notice--error">{error}</p>}

      {clothes.length === 0 ? (
        <div className="empty">
          <span className="empty__icon"><Shirt size={26} strokeWidth={1.5} /></span>
          <h2 className="title">Start with a few favourites</h2>
          <p className="muted">Add a photo of something you own. The colour is picked for you, and you can use it in outfits and daily looks.</p>
          <button className="btn btn--ink" onClick={() => setEditing('new')}><Plus size={18} />Add your first item</button>
        </div>
      ) : shown.length === 0 ? (
        <p className="muted">No items match. Try another category or search.</p>
      ) : (
        <div className="grid">
          {shown.map((c) => <ClothingCard key={c.id} item={c} onEdit={() => setEditing(c)} onDelete={() => remove(c)} />)}
        </div>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add an item' : 'Edit item'} onClose={() => setEditing(null)}>
          <ItemForm initial={editing === 'new' ? null : editing} submitLabel={editing === 'new' ? 'Add to wardrobe' : 'Save changes'}
                    onSubmit={save} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </section>
  )
}
