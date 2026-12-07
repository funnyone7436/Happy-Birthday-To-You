import React, { Suspense, useRef, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'

import BdayBackground from './components/BdayBackground'
import CircleObjects from './components/MusicStaff'
import AnimatedMusicStaff from './components/AnimatedMusicStaff'
import CameraOrbitController from './components/CameraController'
import PoseMotionValueDetector from './components/PoseMotionValueDetector'
import AppUI from './components/AppUI' 

export default function App() {
  const bgMusic = useRef(null)
  const poseLandmarksRef = useRef(null)
  const explosionCountRef = useRef(0)

  const [isAutoMode, setIsAutoMode] = useState(true)
  const [comboMode, setComboMode] = useState('SKY_VIEW')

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
    <div style={{ width: '100vw', height: '100dvh', minHeight: '100%', position: 'relative', touchAction: 'none' }}>
      
      <PoseMotionValueDetector 
        onPoseUpdate={(pose) => { 
          poseLandmarksRef.current = pose.raw2DLandmarks 
        }} 
        debug={false} 
      />

      <AppUI 
        isAutoMode={isAutoMode} 
        setIsAutoMode={setIsAutoMode}
        comboMode={comboMode}
        setComboMode={setComboMode}
        motionValue={0}
        isGameActive={true}
      />

      {/* 🚨 PERFORMANCE BOOST: dpr limits pixel density scaling, performance allows dynamic frame dropping if needed */}
      <Canvas 
        camera={{ position: [0, -0.03, 0.1] }}
        dpr={[1, 2]} 
        performance={{ min: 0.5 }}
      >
        
        <CameraOrbitController 
          isAutoMode={isAutoMode} 
          comboMode={comboMode}
          poseLandmarksRef={poseLandmarksRef}
          explosionCountRef={explosionCountRef} 
          initialAngle={20 * (Math.PI / 180)}
        />
        
        <Suspense fallback={null}>
          
          <BdayBackground 
            bgMusic={bgMusic} 
            poseLandmarksRef={poseLandmarksRef}
            explosionCountRef={explosionCountRef} 
          />
          
          <CircleObjects />
          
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