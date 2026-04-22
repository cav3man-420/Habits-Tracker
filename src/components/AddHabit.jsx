import { useState } from 'react'
import './AddHabit.css'

export const AddHabit = ({ onAdd }) => {
  const [input, setInput] = useState('')

  const handleAdd = () => {
    if (onAdd(input)) {
      setInput('')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <div className="ht-add-row">
      <input 
        className="ht-input" 
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="NUEVO HÁBITO..." 
        maxLength={28} 
      />
      <button className="ht-btn" onClick={handleAdd}>+ AGREGAR</button>
    </div>
  )
}
