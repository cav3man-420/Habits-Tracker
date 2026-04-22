import { useState, useEffect, useMemo } from 'react'

const MONTHS = ['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO','JULIO','AGOSTO','SEPTIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE']
const STORAGE_KEY = 'habitTrackerData'

const INITIAL_HABITS = [
  { id: 1, name: 'EJERCICIO', checks: {} },
  { id: 2, name: 'LECTURA 30MIN', checks: {} },
  { id: 3, name: 'MEDITACIÓN', checks: {} },
  { id: 4, name: 'SIN AZÚCAR', checks: {} },
]

const INITIAL_EVENTS = []

const loadFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error)
  }
  return null
}

const saveToStorage = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}

export const useHabitTracker = () => {
  const now = new Date()
  
  const [state, setState] = useState(() => {
    const stored = loadFromStorage()
    if (stored) {
      return {
        year: stored.year || now.getFullYear(),
        month: stored.month !== undefined ? stored.month : now.getMonth(),
        habits: stored.habits || INITIAL_HABITS,
        nextId: stored.nextId || 5,
        events: stored.events || INITIAL_EVENTS,
        nextEventId: stored.nextEventId || 1
      }
    }
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      habits: INITIAL_HABITS,
      nextId: 5,
      events: INITIAL_EVENTS,
      nextEventId: 1
    }
  })

  useEffect(() => {
    saveToStorage(state)
  }, [state])

  const daysInMonth = (y, m) => {
    return new Date(y, m + 1, 0).getDate()
  }

  const checkKey = (y, m, d) => {
    return `${y}-${m}-${d}`
  }

  const changeMonth = (dir) => {
    setState(prev => {
      let newMonth = prev.month + dir
      let newYear = prev.year
      if (newMonth < 0) { newMonth = 11; newYear-- }
      if (newMonth > 11) { newMonth = 0; newYear++ }
      return { ...prev, month: newMonth, year: newYear }
    })
  }

  const toggleDay = (habitId, day) => {
    const isCurrentMonth = state.year === now.getFullYear() && state.month === now.getMonth()
    if (isCurrentMonth && day > now.getDate()) return
    
    setState(prev => ({
      ...prev,
      habits: prev.habits.map(h => {
        if (h.id === habitId) {
          const key = checkKey(state.year, state.month, day)
          return {
            ...h,
            checks: {
              ...h.checks,
              [key]: !h.checks[key]
            }
          }
        }
        return h
      })
    }))
  }

  const addHabit = (name) => {
    const habitName = name.trim().toUpperCase()
    if (!habitName) return false
    setState(prev => ({
      ...prev,
      habits: [...prev.habits, { id: prev.nextId, name: habitName, checks: {} }],
      nextId: prev.nextId + 1
    }))
    return true
  }

  const deleteHabit = (id) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.filter(h => h.id !== id)
    }))
  }

  const getStreak = (habit) => {
    const isCurrentMonth = state.year === now.getFullYear() && state.month === now.getMonth()
    const maxDay = isCurrentMonth ? now.getDate() : daysInMonth(state.year, state.month)
    let streak = 0
    for (let d = maxDay; d >= 1; d--) {
      if (habit.checks[checkKey(state.year, state.month, d)]) streak++
      else break
    }
    return streak
  }

  const getPct = (habit) => {
    const isCurrentMonth = state.year === now.getFullYear() && state.month === now.getMonth()
    const total = isCurrentMonth ? now.getDate() : daysInMonth(state.year, state.month)
    let done = 0
    for (let d = 1; d <= total; d++) {
      if (habit.checks[checkKey(state.year, state.month, d)]) done++
    }
    return total === 0 ? 0 : Math.round((done / total) * 100)
  }

  const addEvent = (eventData) => {
    const { title, date, type = 'event', color = '#F25623' } = eventData
    if (!title || !date) return false
    
    setState(prev => ({
      ...prev,
      events: [
        ...prev.events,
        {
          id: prev.nextEventId,
          title: title.toUpperCase(),
          date,
          type,
          color
        }
      ],
      nextEventId: prev.nextEventId + 1
    }))
    return true
  }

  const deleteEvent = (eventId) => {
    setState(prev => ({
      ...prev,
      events: prev.events.filter(e => e.id !== eventId)
    }))
  }

  const editEvent = (eventId, eventData) => {
    const { title, date, type, color } = eventData
    setState(prev => ({
      ...prev,
      events: prev.events.map(e => 
        e.id === eventId 
          ? { ...e, title: title.toUpperCase(), date, type, color }
          : e
      )
    }))
  }

  const reorderHabits = (sourceIndex, destinationIndex) => {
    setState(prev => {
      const newHabits = [...prev.habits]
      const [removed] = newHabits.splice(sourceIndex, 1)
      newHabits.splice(destinationIndex, 0, removed)
      return {
        ...prev,
        habits: newHabits
      }
    })
  }

  const getEventsForDate = (year, month, day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return state.events.filter(e => e.date === dateStr)
  }

  const getEventsForMonth = (year, month) => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`
    return state.events.filter(e => e.date.startsWith(prefix))
  }

  const days = daysInMonth(state.year, state.month)
  const isCurrentMonth = state.year === now.getFullYear() && state.month === now.getMonth()
  const todayDay = now.getDate()
  const showDays = Math.min(days, 31)
  const step = showDays > 24 ? 3 : (showDays > 16 ? 2 : 1)

  const completedToday = useMemo(() => {
    if (!isCurrentMonth || state.habits.length === 0) return 0
    return state.habits.filter(h => h.checks[checkKey(state.year, state.month, todayDay)]).length
  }, [state.habits, state.year, state.month, isCurrentMonth, todayDay])

  const totalHabits = state.habits.length
  const pctToday = totalHabits === 0 ? 0 : Math.round((completedToday / totalHabits) * 100)
  const totalStreak = state.habits.reduce((max, h) => Math.max(max, getStreak(h)), 0)
  const avgPct = totalHabits === 0 ? 0 : Math.round(state.habits.reduce((a, h) => a + getPct(h), 0) / totalHabits)

  return {
    state,
    MONTHS,
    daysInMonth,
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
    getEventsForDate,
    getEventsForMonth,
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
  }
}
