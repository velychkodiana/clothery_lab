import { Shirt, X } from 'lucide-react'
import { imgUrl } from '../api'

const ORDER = ['OUTER', 'TOP', 'BOTTOM', 'ACCESSORY', 'SHOES']

/**
 * Collage of an outfit. Shows exactly the items in it (any number per category), so there are no gaps.
 * onRemove adds a small remove button on each piece (used while building an outfit).
 */
export default function Board({ items, onRemove, empty }) {
  if (items.length === 0) return empty ? <div className="board-empty">{empty}</div> : null

  const sorted = [...items].sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category))
  const n = sorted.length
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4

  return (
    <div className="board" style={{ '--cols': cols }}>
      {sorted.map((it) => (
        <div key={it.id} className="piece" title={it.name}>
          {it.imageUrl ? <img src={imgUrl(it.imageUrl)} alt={it.name} /> : <Shirt size={28} strokeWidth={1.5} />}
          {onRemove && (
            <button type="button" className="piece__x" aria-label={`Remove ${it.name}`} onClick={() => onRemove(it)}>
              <X size={14} />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
