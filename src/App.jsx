import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { DragDropContext, Droppable } from '@hello-pangea/dnd'
import { useAuth } from './context/AuthContext'
import { useHabitTracker } from './hooks/useHabitTracker'
import { Header } from './components/Header'
import { MonthNav } from './components/MonthNav'
import { AddHabit } from './components/AddHabit'
import { HabitRow } from './components/HabitRow'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Calendar } from './components/Calendar'
import { EventDialog } from './components/EventDialog'
import { Login } from './components/Login'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Cronometro } from './components/Cronometro'
import './App.css'

function HabitTrackerApp() {
  const { logout } = useAuth()
  
  const {
    state,
    MONTHS,
    checkKey,
    changeMonth,
    toggleDay,
    addHabit,
    deleteHabit,
    getStreak,
    getPct,
    addEvent,
    deleteEvent,
    editEvent,
    reorderHabits,
    days,
    isCurrentMonth,
    todayDay,
    showDays,
    step,
    completedToday,
    totalHabits,
    pctToday,
    totalStreak,
    avgPct
  } = useHabitTracker()

  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, habitId: null, habitName: '' })
  const [eventDialog, setEventDialog] = useState({ isOpen: false, date: null, existingEvent: null })

  const handleDeleteClick = (id, name) => {
    setDeleteConfirm({ isOpen: true, habitId: id, habitName: name })
  }

  const handleDeleteConfirm = () => {
    if (deleteConfirm.habitId) {
      deleteHabit(deleteConfirm.habitId)
    }
    setDeleteConfirm({ isOpen: false, habitId: null, habitName: '' })
  }

  const handleDeleteCancel = () => {
    setDeleteConfirm({ isOpen: false, habitId: null, habitName: '' })
  }

  const handleDateClick = (date) => {
    setEventDialog({ isOpen: true, date, existingEvent: null })
  }

  const handleAddEvent = (date) => {
    setEventDialog({ isOpen: true, date, existingEvent: null })
  }

  const handleDeleteEvent = (eventId) => {
    deleteEvent(eventId)
  }

  const handleEventDialogClose = () => {
    setEventDialog({ isOpen: false, date: null, existingEvent: null })
  }

  const handleEventAdd = (eventData) => {
    addEvent(eventData)
  }

  const handleEventEdit = (eventId, eventData) => {
    editEvent(eventId, eventData)
  }

  const handleDragEnd = (result) => {
    if (!result.destination) return
    const sourceIndex = result.source.index
    const destinationIndex = result.destination.index
    if (sourceIndex !== destinationIndex) {
      reorderHabits(sourceIndex, destinationIndex)
    }
  }

  const monthName = MONTHS[state.month]

  return (
    <div className="ht-root">
      <Header pctToday={pctToday} avgPct={avgPct} totalStreak={totalStreak} onLogout={logout} />

      <MonthNav 
        monthName={monthName}
        year={state.year}
        onPrev={() => changeMonth(-1)}
        onNext={() => changeMonth(1)}
      />

      <AddHabit onAdd={addHabit} />

      <div className="ht-table-wrap">
        <DragDropContext onDragEnd={handleDragEnd}>
          <table className="ht-table">
            <thead>
              <tr>
                <th className="ht-th-name">HÁBITO</th>
                {Array.from({ length: showDays }, (_, i) => i + 1).map(d => {
                  const isToday = isCurrentMonth && d === todayDay
                  const labelClass = isToday ? 'today-label' : ''
                  const showLabel = d === 1 || d % step === 0 || d === showDays
                  return (
                    <th key={d}>
                      <span className={`day-num ${labelClass}`}>{showLabel ? d : ''}</span>
                    </th>
                  )
                })}
                <th>STK</th>
                <th>PCT</th>
                <th></th>
              </tr>
            </thead>
            <Droppable droppableId="habits">
              {(provided) => (
                <tbody ref={provided.innerRef} {...provided.droppableProps}>
                  {state.habits.length === 0 ? (
                    <tr>
                      <td colSpan={showDays + 4} className="ht-empty">— SIN HÁBITOS REGISTRADOS —</td>
                    </tr>
                  ) : (
                    state.habits.map((habit, index) => (
                      <HabitRow
                        key={habit.id}
                        habit={habit}
                        index={index}
                        showDays={showDays}
                        isCurrentMonth={isCurrentMonth}
                        todayDay={todayDay}
                        step={step}
                        year={state.year}
                        month={state.month}
                        checkKey={checkKey}
                        onToggle={toggleDay}
                        onDelete={() => handleDeleteClick(habit.id, habit.name)}
                        getStreak={getStreak}
                        getPct={getPct}
                      />
                    ))
                  )}
                  {provided.placeholder}
                </tbody>
              )}
            </Droppable>
          </table>
        </DragDropContext>
      </div>

      <div className="ht-progress-bar">
        <div className="ht-progress-fill" style={{ width: pctToday + '%' }}></div>
      </div>
      <div className="ht-footer">
        <span>COMPLETADO HOY: {completedToday}/{totalHabits}</span>
        <span>STAGE {String(state.month + 1).padStart(2, '0')}</span>
      </div>

      <Calendar
        year={state.year}
        month={state.month}
        events={state.events}
        onDateClick={handleDateClick}
        onAddEvent={handleAddEvent}
        onDeleteEvent={handleDeleteEvent}
      />

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title="ELIMINAR HÁBITO"
        message={`¿Estás seguro de que deseas eliminar "${deleteConfirm.habitName}"? Esta acción no se puede deshacer.`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      <EventDialog
        isOpen={eventDialog.isOpen}
        date={eventDialog.date}
        existingEvent={eventDialog.existingEvent}
        onClose={handleEventDialogClose}
        onAdd={handleEventAdd}
        onEdit={handleEventEdit}
      />
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HabitTrackerApp />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cronometro"
        element={
          <ProtectedRoute>
            <Cronometro />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
