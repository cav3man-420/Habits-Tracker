import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const MONTHS = ['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO','JULIO','AGOSTO','SEPTIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE']

const INITIAL_HABITS = [
  { id: 1, name: 'EJERCICIO', checks: {} },
  { id: 2, name: 'LECTURA 30MIN', checks: {} },
  { id: 3, name: 'MEDITACIÓN', checks: {} },
  { id: 4, name: 'SIN AZÚCAR', checks: {} },
]

export const useHabitTracker = () => {
  const { user } = useAuth()
  const now = new Date()
  
  const [state, setState] = useState(() => ({
    year: now.getFullYear(),
    month: now.getMonth(),
    habits: INITIAL_HABITS,
    nextId: 5,
    events: [],
    nextEventId: 1
  }))

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    loadData()
  }, [user])

  const loadData = async () => {
    try {
      const { data: habitsData, error: habitsError } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', user.id)

      if (habitsError) throw habitsError

      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', user.id)

      if (eventsError) throw eventsError

      setState(prev => ({
        ...prev,
        habits: habitsData?.map(h => ({
          id: h.id,
          name: h.name,
          checks: h.checks || {},
          order: h.order
        })) || INITIAL_HABITS,
        events: eventsData?.map(e => ({
          id: e.id,
          title: e.title,
          date: e.date,
          type: e.type,
          color: e.color
        })) || [],
        nextId: habitsData?.length ? Math.max(...habitsData.map(h => h.id)) + 1 : 5,
        nextEventId: eventsData?.length ? Math.max(...eventsData.map(e => e.id)) + 1 : 1
      }))
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveHabit = async (habit) => {
    if (!user) return
    
    const { error } = await supabase
      .from('habits')
      .upsert({
        id: habit.id,
        user_id: user.id,
        name: habit.name,
        checks: habit.checks,
        order: habit.order || 0
      })

    if (error) console.error('Error saving habit:', error)
  }

  const saveEvent = async (event) => {
    if (!user) return
    
    const { error } = await supabase
      .from('events')
      .upsert({
        id: event.id,
        user_id: user.id,
        title: event.title,
        date: event.date,
        type: event.type,
        color: event.color
      })

    if (error) console.error('Error saving event:', error)
  }

  const deleteHabitFromDB = async (habitId) => {
    if (!user) return
    
    const { error } = await supabase
      .from('habits')
      .delete()
      .eq('id', habitId)
      .eq('user_id', user.id)

    if (error) console.error('Error deleting habit:', error)
  }

  const deleteEventFromDB = async (eventId) => {
    if (!user) return
    
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', eventId)
      .eq('user_id', user.id)

    if (error) console.error('Error deleting event:', error)
  }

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

  const toggleDay = async (habitId, day) => {
    const isCurrentMonth = state.year === now.getFullYear() && state.month === now.getMonth()
    if (isCurrentMonth && day > now.getDate()) return
    
    setState(prev => {
      const updatedHabits = prev.habits.map(h => {
        if (h.id === habitId) {
          const key = checkKey(state.year, state.month, day)
          const updated = {
            ...h,
            checks: {
              ...h.checks,
              [key]: !h.checks[key]
            }
          }
          saveHabit(updated)
          return updated
        }
        return h
      })
      return { ...prev, habits: updatedHabits }
    })
  }

  const addHabit = async (name) => {
    const habitName = name.trim().toUpperCase()
    if (!habitName) return false
    
    const newHabit = { id: state.nextId, name: habitName, checks: {}, order: state.habits.length }
    
    setState(prev => ({
      ...prev,
      habits: [...prev.habits, newHabit],
      nextId: prev.nextId + 1
    }))
    
    await saveHabit(newHabit)
    return true
  }

  const deleteHabit = async (id) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.filter(h => h.id !== id)
    }))
    await deleteHabitFromDB(id)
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

  const addEvent = async (eventData) => {
    const { title, date, type = 'event', color = '#F25623' } = eventData
    if (!title || !date) return false
    
    const newEvent = {
      id: state.nextEventId,
      title: title.toUpperCase(),
      date,
      type,
      color
    }
    
    setState(prev => ({
      ...prev,
      events: [...prev.events, newEvent],
      nextEventId: prev.nextEventId + 1
    }))
    
    await saveEvent(newEvent)
    return true
  }

  const deleteEvent = async (eventId) => {
    setState(prev => ({
      ...prev,
      events: prev.events.filter(e => e.id !== eventId)
    }))
    await deleteEventFromDB(eventId)
  }

  const editEvent = async (eventId, eventData) => {
    const { title, date, type, color } = eventData
    const updatedEvent = { title: title.toUpperCase(), date, type, color }
    
    setState(prev => ({
      ...prev,
      events: prev.events.map(e => 
        e.id === eventId 
          ? { ...e, ...updatedEvent }
          : e
      )
    }))
    
    await saveEvent({ id: eventId, ...updatedEvent })
  }

  const reorderHabits = async (sourceIndex, destinationIndex) => {
    const newHabits = [...state.habits]
    const [removed] = newHabits.splice(sourceIndex, 1)
    newHabits.splice(destinationIndex, 0, removed)
    
    setState(prev => ({
      ...prev,
      habits: newHabits
    }))
    
    for (let i = 0; i < newHabits.length; i++) {
      await saveHabit({ ...newHabits[i], order: i })
    }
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
    avgPct,
    loading
  }
}
