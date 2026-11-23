import { Pencil, Shirt, Trash2 } from 'lucide-react'
import { COLORS, label } from '../constants'
import { imgUrl } from '../api'

/** Wardrobe card. Edit and delete appear on hover or keyboard focus. */
export default function ClothingCard({ item, onEdit, onDelete }) {
  return (
    <article className="item">
      <div className="item__photo">
        {item.imageUrl ? <img src={imgUrl(item.imageUrl)} alt={item.name} loading="lazy" /> : <Shirt size={40} strokeWidth={1.25} />}
        <div className="item__actions">
          <button className="icon-btn icon-btn--sm" onClick={onEdit} aria-label={`Edit ${item.name}`}><Pencil size={15} /></button>
          <button className="icon-btn icon-btn--sm icon-btn--danger" onClick={onDelete} aria-label={`Delete ${item.name}`}><Trash2 size={15} /></button>
        </div>
      </div>
      <div className="item__body">
        <span className="item__name" title={item.name}>{item.name}</span>
        <div className="item__meta">
          <span>{label(item.category)}</span>
          {item.color && (
            <span className="item__color"><i className="dot" style={{ background: COLORS[item.color] }} />{item.color}</span>
          )}
        </div>
      </div>
    </article>
  )
}
