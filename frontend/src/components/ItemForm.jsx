import { useState } from 'react'
import { ImagePlus, Sparkles } from 'lucide-react'
import { CATEGORIES, COLORS, COLOR_NAMES, label } from '../constants'
import { detectColor, trimPhoto } from '../color'
import { imgUrl } from '../api'

/** Add / edit form. Shows the photo right away and fills in the colour from it. */
export default function ItemForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name || '')
  const [category, setCategory] = useState(initial?.category || 'TOP')
  const [color, setColor] = useState(initial?.color || '')
  const [colorTouched, setColorTouched] = useState(Boolean(initial?.color))
  const [auto, setAuto] = useState(false)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(initial?.imageUrl ? imgUrl(initial.imageUrl) : null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pickFile(e) {
    const picked = e.target.files[0]
    if (!picked) return
    const f = await trimPhoto(picked) // crop empty background so every item fills its tile
    setFile(f)
    setPreview(URL.createObjectURL(f))
    if (!colorTouched) {
      const c = await detectColor(f)
      if (c) { setColor(c); setAuto(true) }
    }
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const data = new FormData()
    data.append('name', name)
    data.append('category', category)
    data.append('color', color)
    if (file) data.append('photo', file)
    try { await onSubmit(data) } catch (err) { setError(err.message); setBusy(false) }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <div className="form-grid">
        <label className={'drop' + (preview ? ' drop--filled' : '')}>
          {preview
            ? <img src={preview} alt="Preview of the chosen photo" />
            : <span className="drop__hint"><ImagePlus size={28} strokeWidth={1.5} />Add a photo</span>}
          <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} />
        </label>

        <div className="stack">
          <div className="field">
            <label className="field__label" htmlFor="item-name">Name</label>
            <input id="item-name" className="input" placeholder="Blue denim jacket" value={name} maxLength={80}
                   onChange={(e) => setName(e.target.value)} required autoFocus />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="item-cat">Category</label>
            <select id="item-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="item-color">Colour</label>
            <div className="color-row">
              <i className="dot" style={{ width: 26, height: 26, background: COLORS[color] || 'transparent' }} />
              <select id="item-color" className="select" value={color}
                      onChange={(e) => { setColor(e.target.value); setColorTouched(true); setAuto(false) }}>
                <option value="">No colour</option>
                {COLOR_NAMES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {auto && <span className="small muted row" style={{ gap: 6 }}><Sparkles size={14} />Picked from your photo. Change it if it looks off.</span>}
          </div>
        </div>
      </div>
      {error && <p className="notice notice--error">{error}</p>}
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn--ink" disabled={busy}>{busy ? 'Saving' : submitLabel}</button>
      </div>
    </form>
  )
}
