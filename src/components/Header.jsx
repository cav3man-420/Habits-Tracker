import { useNavigate } from 'react-router-dom'
import './Header.css'

export const Header = ({ pctToday, avgPct, totalStreak, onLogout }) => {
  const navigate = useNavigate()

  return (
    <div className="ht-header">
      <div>
        <div className="ht-title">HABIT // TRACKER</div>
        <div className="ht-subtitle">Sistema de seguimiento — 2026</div>
      </div>
      <div className="ht-stats">
        <div className="ht-stat">
          <div className="ht-stat-num">{pctToday}%</div>
          <div className="ht-stat-label">HOY</div>
        </div>
        <div className="ht-stat">
          <div className="ht-stat-num">{avgPct}%</div>
          <div className="ht-stat-label">MES</div>
        </div>
        <div className="ht-stat">
          <div className="ht-stat-num">{totalStreak}</div>
          <div className="ht-stat-label">RACHA</div>
        </div>
      </div>
      <div className="ht-header-actions">
        <button className="ht-btn ht-btn-sm" onClick={() => navigate('/cronometro')}>
          CRONÓMETRO
        </button>
        {onLogout && (
          <button className="ht-btn ht-btn-sm header-logout-btn" onClick={onLogout}>
            CERRAR SESION
          </button>
        )}
      </div>
    </div>
  )
}
