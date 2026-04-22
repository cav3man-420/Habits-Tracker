import { useEffect } from 'react'
import './ConfirmDialog.css'

export const ConfirmDialog = ({ isOpen, title, message, onConfirm, onCancel }) => {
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

  if (!isOpen) return null

  return (
    <div className="confirm-overlay">
      <div className="confirm-dialog">
        <div className="confirm-title">{title}</div>
        <div className="confirm-message">{message}</div>
        <div className="confirm-actions">
          <button className="ht-btn ht-btn-sm" onClick={onCancel}>CANCELAR</button>
          <button className="ht-btn ht-btn-sm confirm-delete" onClick={onConfirm}>ELIMINAR</button>
        </div>
      </div>
    </div>
  )
}
