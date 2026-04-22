import './MonthNav.css'

export const MonthNav = ({ monthName, year, onPrev, onNext }) => {
  return (
    <div className="ht-month-nav">
      <button className="ht-btn" onClick={onPrev}>&#8592; PREV</button>
      <div className="ht-month-name">{monthName} {year}</div>
      <button className="ht-btn" onClick={onNext}>NEXT &#8594;</button>
    </div>
  )
}
