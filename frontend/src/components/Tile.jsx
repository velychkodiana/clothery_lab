import { Check, Shirt } from 'lucide-react'
import { imgUrl } from '../api'

/** Selectable item in the outfit picker. */
export default function Tile({ item, selected, onClick }) {
  return (
    <button type="button" className={'tile' + (selected ? ' tile--on' : '')} onClick={onClick} aria-pressed={selected} title={item.name}>
      <span className="tile__photo">
        {item.imageUrl ? <img src={imgUrl(item.imageUrl)} alt="" loading="lazy" /> : <Shirt size={26} strokeWidth={1.5} />}
        {selected && <span className="tile__check"><Check size={14} strokeWidth={3} /></span>}
      </span>
      <span className="tile__name">{item.name}</span>
    </button>
  )
}
