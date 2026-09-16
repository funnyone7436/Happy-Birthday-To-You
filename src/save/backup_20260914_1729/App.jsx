import React, { Suspense, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'

// Import your components
import BdayBackground from './components/BdayBackground'
import CircleObjects from './components/MusicStaff'
import AnimatedMusicStaff from './components/AnimatedMusicStaff'
import CameraOrbitController from './components/CameraController'

export default function App() {
  const bgMusic = useRef(null)

  useEffect(() => {
    bgMusic.current = new Audio(`${import.meta.env.BASE_URL}sound/HappyBirthday.mp3`)
    bgMusic.current.loop = true
    bgMusic.current.volume = 0.3 

    return () => {
      if (bgMusic.current) {
        bgMusic.current.pause()
        bgMusic.current = null
      }
    }
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, -0.03, 0.1] }}>
        
        <CameraOrbitController isAutoMode={true} />
        
        <Suspense fallback={null}>
          
          {/* Background & Click Handler */}
          <BdayBackground bgMusic={bgMusic} />
          
          {/* Your circular objects */}
          <CircleObjects />
          
          {/* RENDER THE MUSIC STAFF HERE! */}
          <AnimatedMusicStaff 
            position={[0, 60, 100]} 
            scale={1} 
            facing={0} 
            bgMusic={bgMusic}
          />

        </Suspense>
      </Canvas>
    </div>
  )
}