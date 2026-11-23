import { Flower2, Leaf, Snowflake, Sun } from 'lucide-react'
import { SEASONS } from '../constants'

const ICON = { SPRING: Flower2, SUMMER: Sun, AUTUMN: Leaf, WINTER: Snowflake }

/** Season buttons. withAll adds an "All" option (used for filtering). */
export default function SeasonChips({ value, onChange, withAll }) {
  const keys = withAll ? ['ALL', ...Object.keys(SEASONS).filter((k) => k !== 'ANY')] : Object.keys(SEASONS)
  return (
    <div className="pills" role="group" aria-label="Season">
      {keys.map((k) => {
        const Icon = ICON[k]
        return (
          <button key={k} type="button" className={k === value ? 'pill pill--on' : 'pill'} aria-pressed={k === value} onClick={() => onChange(k)}>
            {Icon && <Icon size={15} />}
            {k === 'ALL' ? 'All' : SEASONS[k]}
          </button>
        )
      })}
    </div>
  )
}
