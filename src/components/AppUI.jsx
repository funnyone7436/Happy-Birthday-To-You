import React, { useEffect, useRef } from 'react'

export default function AppUI({ motionValue, isGameActive, isAutoMode, setIsAutoMode }) {
  const motionValRef = useRef(0) 

  useEffect(() => {
    motionValRef.current = motionValue
  }, [motionValue])

  // 🚨 UPDATED: Swapped the 7th color to a much lighter, brighter mint green (#5cf6cf)
  const birthdayColors = ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1', '#fbb1bd', '#ffd166', '#4ade80', '#118ab2']

  const birthdayText = "Happy Birthday To You!"

  return (
    <>
      {/* Bottom Center: Happy Birthday Title */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: '12px 24px',
        borderRadius: '16px',
        fontWeight: 'bold',
        zIndex: 1000,
        textAlign: 'center',
        border: '2px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 16px rgba(0,0,0,0.4)'
      }}>
        <div style={{ fontSize: '24px', letterSpacing: '1px', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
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

      {/* Bottom Right: Source Link */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: 'rgba(0,0,0,0.6)',
        color: 'white',
        padding: '6px 10px',
        borderRadius: '8px',
        fontSize: '14px',
        zIndex: 1000
      }}>
        <div>🔐 No worries, just fun!</div>
        <a href="https://github.com/funnyone7436/Happy-Birthday-To-You" target="_blank" rel="noreferrer" style={{ color: '#61dafb' }}>
          🔍 View full source
        </a>
      </div>
    </>
  )
}