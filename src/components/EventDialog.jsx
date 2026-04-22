import { useState, useEffect } from 'react'
import './EventDialog.css'

export const EventDialog = ({ isOpen, date, onClose, onAdd, onEdit, existingEvent }) => {
  const [title, setTitle] = useState('')
  const [type, setType] = useState('event')
  const [color, setColor] = useState('#F25623')

  useEffect(() => {
    if (existingEvent) {
      setTitle(existingEvent.title)
      setType(existingEvent.type || 'event')
      setColor(existingEvent.color || '#F25623')
    } else {
      setTitle('')
      setType('event')
      setColor('#F25623')
    }
  }, [existingEvent, isOpen])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return

    const eventData = {
      title: title.trim(),
      date,
      type,
      color
    }

    if (existingEvent) {
      onEdit(existingEvent.id, eventData)
    } else {
      onAdd(eventData)
    }
    onClose()
  }

  if (!isOpen) return null

  const colors = ['#F25623', '#00D9FF', '#00FF88', '#FFD700', '#FF6B9D', '#A855F7']

  return (
    <div className="event-overlay">
      <div className="event-dialog">
        <div className="event-header">
          <h3>{existingEvent ? 'EDITAR EVENTO' : 'NUEVO EVENTO'}</h3>
          <button className="event-close" onClick={onClose}>✕</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="event-form-group">
            <label>FECHA</label>
            <input
              type="date"
              className="event-input"
              value={date}
              onChange={(e) => onAdd({ ...{ title, type, color }, date: e.target.value })}
              disabled
            />
          </div>

          <div className="event-form-group">
            <label>TÍTULO</label>
            <input
              type="text"
              className="event-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título del evento..."
              maxLength={50}
              autoFocus
            />
          </div>

          <div className="event-form-group">
            <label>TIPO</label>
            <select className="event-input" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="event">EVENTO</option>
              <option value="special">FECHA ESPECIAL</option>
              <option value="reminder">RECORDATORIO</option>
              <option value="deadline">LÍMITE</option>
            </select>
          </div>

          <div className="event-form-group">
            <label>COLOR</label>
            <div className="event-colors">
              {colors.map(c => (
                <button
                  key={c}
                  type="button"
                  className={`event-color-btn ${color === c ? 'selected' : ''}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

          <div className="event-actions">
            <button type="button" className="ht-btn ht-btn-sm" onClick={onClose}>
              CANCELAR
            </button>
            <button type="submit" className="ht-btn">
              {existingEvent ? 'GUARDAR' : 'AGREGAR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
