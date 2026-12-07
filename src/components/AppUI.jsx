import React, { useEffect, useRef } from 'react'

export default function AppUI({
  motionValue,
  isGameActive,
  isAutoMode,
  setIsAutoMode,
  comboMode = 'SKY_VIEW',
  setComboMode,
}) {
  const motionValRef = useRef(0) 

  useEffect(() => {
    motionValRef.current = motionValue
  }, [motionValue])

  // 🚨 UPDATED: Swapped the 7th color to a much lighter, brighter mint green (#5cf6cf)
  const birthdayColors = ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1', '#fbb1bd', '#ffd166', '#4ade80', '#118ab2']

  const birthdayText = "Happy Birthday To You!"

  return (
    <>
      {/* Combo Camera Mode Toggle */}
      <button
        type="button"
        className="bday-combo-btn"
        onClick={() => setComboMode?.(prev => prev === 'SKY_VIEW' ? 'DIORAMA_VIEW' : 'SKY_VIEW')}
        style={{
          background: comboMode === 'SKY_VIEW' ? 'rgba(255, 10, 84, 0.9)' : 'rgba(17, 138, 178, 0.9)',
        }}
      >
        <div className="bday-combo-label">
          Combo Camera Mode
        </div>
        <div className="bday-combo-value">
          {comboMode === 'SKY_VIEW' ? '🌌 Sky View (Look Up)' : '🌍 Diorama (Zoom Out)'}
        </div>
      </button>

      {/* Happy Birthday Title */}
      <div className="bday-title-card">
        <div className="bday-title-text">
          {birthdayText.split('').map((char, index) => (
            <span 
              key={index} 
              style={{ 
                color: char !== ' ' ? birthdayColors[index % birthdayColors.length] : 'inherit' 
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </div>
      </div>

      {/* Source Link */}
      <div className="bday-source-card">
        <div>🔐 No worries, just fun!</div>
        <a href="https://github.com/funnyone7436/Happy-Birthday-To-You" target="_blank" rel="noreferrer" style={{ color: '#61dafb' }}>
          🔍 View full source
        </a>
      </div>
    </>
  )
}