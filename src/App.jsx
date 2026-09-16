import React, { Suspense, useRef, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'

import BdayBackground from './components/BdayBackground'
import CircleObjects from './components/MusicStaff'
import AnimatedMusicStaff from './components/AnimatedMusicStaff'
import CameraOrbitController from './components/CameraController'
import PoseMotionValueDetector from './components/PoseMotionValueDetector'
import AppUI from './components/AppUI' // 🚨 NEW: Import the UI component

export default function App() {
  const bgMusic = useRef(null)
  const poseLandmarksRef = useRef(null)
  const explosionCountRef = useRef(0)

  // 🚨 NEW: State to link the UI toggle button to the camera controller
  const [isAutoMode, setIsAutoMode] = useState(true)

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
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      
      <PoseMotionValueDetector 
        onPoseUpdate={(pose) => { 
          poseLandmarksRef.current = pose.raw2DLandmarks 
        }} 
        debug={false} 
      />

      {/* 🚨 NEW: Render the UI overlay over the Canvas */}
      <AppUI 
        isAutoMode={isAutoMode} 
        setIsAutoMode={setIsAutoMode}
        motionValue={0}
        isGameActive={true}
      />

      <Canvas camera={{ position: [0, -0.03, 0.1] }}>
        
        <CameraOrbitController 
          isAutoMode={isAutoMode} // 🚨 Pass the dynamic state here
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