import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Cronometro.css'

export const Cronometro = () => {
  const navigate = useNavigate()
  const [time, setTime] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [laps, setLaps] = useState([])
  const intervalRef = useRef(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const formatTime = (ms) => {
    const hours = Math.floor(ms / 3600000)
    const minutes = Math.floor((ms % 3600000) / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    const centiseconds = Math.floor((ms % 1000) / 10)

    return {
      hours: String(hours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0'),
      centiseconds: String(centiseconds).padStart(2, '0')
    }
  }

  const toggle = () => {
    if (isRunning) {
      clearInterval(intervalRef.current)
      setIsRunning(false)
    } else {
      intervalRef.current = setInterval(() => {
        setTime(prev => prev + 10)
      }, 10)
      setIsRunning(true)
    }
  }

  const reset = () => {
    clearInterval(intervalRef.current)
    setIsRunning(false)
    setTime(0)
    setLaps([])
  }

  const addLap = () => {
    if (time > 0) {
      setLaps(prev => [{ time, number: prev.length + 1 }, ...prev])
    }
  }

  const formatted = formatTime(time)

  return (
    <div className="cronometro-root">
      <div className="cronometro-header">
        <div>
          <h1 className="cronometro-title">CRONÓMETRO</h1>
          <p className="cronometro-subtitle">SISTEMA DE TIEMPO</p>
        </div>
        <button 
          className="cronometro-btn cronometro-btn-back"
          onClick={() => navigate('/')}
        >
          ← VOLVER
        </button>
      </div>

      <div className="cronometro-display">
        <span className="cronometro-time">{formatted.hours}</span>
        <span className="cronometro-separator">:</span>
        <span className="cronometro-time">{formatted.minutes}</span>
        <span className="cronometro-separator">:</span>
        <span className="cronometro-time">{formatted.seconds}</span>
        <span className="cronometro-separator cronometro-separator-small">.</span>
        <span className="cronometro-time cronometro-time-small">{formatted.centiseconds}</span>
      </div>

      <div className="cronometro-controls">
        <button 
          className={`cronometro-btn cronometro-btn-primary ${isRunning ? 'cronometro-btn-pause' : ''}`}
          onClick={toggle}
        >
          {isRunning ? 'PAUSAR' : 'INICIAR'}
        </button>
        <button 
          className="cronometro-btn cronometro-btn-secondary"
          onClick={reset}
          disabled={time === 0}
        >
          REINICIAR
        </button>
        <button 
          className="cronometro-btn cronometro-btn-secondary"
          onClick={addLap}
          disabled={!isRunning || time === 0}
        >
          VUELTA
        </button>
      </div>

      {laps.length > 0 && (
        <div className="cronometro-laps">
          <div className="cronometro-laps-header">
            <span className="cronometro-laps-title">VUELTAS</span>
            <span className="cronometro-laps-count">{laps.length}</span>
          </div>
          <div className="cronometro-laps-list">
            {laps.map((lap, index) => {
              const lapFormatted = formatTime(lap.time)
              const prevLapTime = laps[index + 1]?.time || 0
              const diff = lap.time - prevLapTime
              const diffFormatted = formatTime(diff)

              return (
                <div key={lap.number} className="cronometro-lap-row">
                  <span className="cronometro-lap-number">#{lap.number}</span>
                  <span className="cronometro-lap-time">
                    {lapFormatted.hours}:{lapFormatted.minutes}:{lapFormatted.seconds}.{lapFormatted.centiseconds}
                  </span>
                  <span className="cronometro-lap-diff">
                    +{diffFormatted.hours}:{diffFormatted.minutes}:{diffFormatted.seconds}.{diffFormatted.centiseconds}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
