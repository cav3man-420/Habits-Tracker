import { Draggable } from '@hello-pangea/dnd'
import './HabitRow.css'

export const HabitRow = ({ habit, index, showDays, isCurrentMonth, todayDay, step, year, month, checkKey, onToggle, onDelete, getStreak, getPct }) => {
  const streak = getStreak(habit)
  const pct = getPct(habit)

  return (
    <Draggable draggableId={habit.id.toString()} index={index}>
      {(provided, snapshot) => (
        <tr
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`ht-row ${snapshot.isDragging ? 'dragging' : ''}`}
        >
          <td className="ht-habit-name" title={habit.name}>{habit.name}</td>
          {Array.from({ length: showDays }, (_, i) => i + 1).map(d => {
            const key = checkKey(year, month, d)
            const done = !!habit.checks[key]
            const isFuture = isCurrentMonth && d > todayDay
            const isToday = isCurrentMonth && d === todayDay
            let cls = 'ht-dot'
            if (done) cls += ' done'
            else if (isFuture) cls += ' future'
            else if (isToday) cls += ' today'
            const clickable = !isFuture
            return (
              <td key={d} className="ht-dot-cell">
                <span 
                  className={cls} 
                  onClick={clickable ? () => onToggle(habit.id, d) : undefined}
                ></span>
              </td>
            )
          })}
          <td className={`ht-streak ${streak === 0 ? 'cold' : ''}`}>{streak}</td>
          <td className="ht-pct">{pct}%</td>
          <td>
            <button className="ht-del" onClick={() => onDelete(habit.id)}>✕</button>
          </td>
        </tr>
      )}
    </Draggable>
  )
}
