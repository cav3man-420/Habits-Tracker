import { useState } from 'react'
import './Calendar.css'

const WEEK_DAYS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']
const MONTHS = ['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO','JULIO','AGOSTO','SEPTIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE']

export const Calendar = ({ year: initialYear, month: initialMonth, events, onDateClick, onAddEvent, onDeleteEvent }) => {
  const [calendarYear, setCalendarYear] = useState(initialYear)
  const [calendarMonth, setCalendarMonth] = useState(initialMonth)
  const [selectedDate, setSelectedDate] = useState(null)

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay()
  }

  const changeMonth = (dir) => {
    let newMonth = calendarMonth + dir
    let newYear = calendarYear
    if (newMonth < 0) { newMonth = 11; newYear-- }
    if (newMonth > 11) { newMonth = 0; newYear++ }
    setCalendarMonth(newMonth)
    setCalendarYear(newYear)
  }

  const changeYear = (dir) => {
    setCalendarYear(calendarYear + dir)
  }

  const goToToday = () => {
    const today = new Date()
    setCalendarYear(today.getFullYear())
    setCalendarMonth(today.getMonth())
  }

  const daysInMonth = getDaysInMonth(calendarYear, calendarMonth)
  const firstDay = getFirstDayOfMonth(calendarYear, calendarMonth)
  const today = new Date()
  const isCurrentMonth = calendarYear === today.getFullYear() && calendarMonth === today.getMonth()

  const handleDateClick = (day) => {
    const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    setSelectedDate(dateStr)
    onDateClick(dateStr)
  }

  const handleAddEvent = () => {
    if (selectedDate) {
      onAddEvent(selectedDate)
    }
  }

  const handleDeleteEvent = (eventId, e) => {
    e.stopPropagation()
    onDeleteEvent(eventId)
  }

  const getEventsForDay = (day) => {
    const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return events.filter(e => e.date === dateStr)
  }

  const renderCalendar = () => {
    const calendar = []
    
    // Week day headers
    WEEK_DAYS.forEach(day => {
      calendar.push(
        <div key={`header-${day}`} className="calendar-weekday">{day}</div>
      )
    })

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
      calendar.push(<div key={`empty-${i}`} className="calendar-day empty"></div>)
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = isCurrentMonth && day === today.getDate()
      const dayEvents = getEventsForDay(day)
      const isSelected = selectedDate === `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

      calendar.push(
        <div
          key={`day-${day}`}
          className={`calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={() => handleDateClick(day)}
        >
          <span className="calendar-day-number">{day}</span>
          {dayEvents.length > 0 && (
            <div className="calendar-events">
              {dayEvents.slice(0, 3).map(event => (
                <div
                  key={event.id}
                  className="calendar-event"
                  style={{ backgroundColor: event.color }}
                  onClick={(e) => handleDeleteEvent(event.id, e)}
                  title={event.title}
                >
                  {event.title}
                </div>
              ))}
              {dayEvents.length > 3 && (
                <div className="calendar-event-more">+{dayEvents.length - 3}</div>
              )}
            </div>
          )}
        </div>
      )
    }

    return calendar
  }

  return (
    <div className="calendar-container">
      <div className="calendar-header-section">
        <h3 className="calendar-title">CALENDARIO</h3>
        <div className="calendar-nav-buttons">
          <button className="ht-btn ht-btn-sm" onClick={() => changeYear(-1)}>&#8592; AÑO</button>
          <button className="ht-btn ht-btn-sm" onClick={() => changeMonth(-1)}>&#8592; MES</button>
          <button className="ht-btn ht-btn-sm" onClick={goToToday}>HOY</button>
          <button className="ht-btn ht-btn-sm" onClick={() => changeMonth(1)}>MES &#8594;</button>
          <button className="ht-btn ht-btn-sm" onClick={() => changeYear(1)}>AÑO &#8594;</button>
        </div>
      </div>
      <div className="calendar-month-display">
        <span className="calendar-month-name">{MONTHS[calendarMonth]} {calendarYear}</span>
      </div>
      {selectedDate && (
        <div className="calendar-add-event-section">
          <button className="ht-btn ht-btn-sm" onClick={handleAddEvent}>
            + EVENTO
          </button>
        </div>
      )}
      <div className="calendar-grid">
        {renderCalendar()}
      </div>
      {selectedDate && (
        <div className="calendar-selected-info">
          <span className="calendar-selected-date">FECHA: {selectedDate}</span>
        </div>
      )}
    </div>
  )
}
