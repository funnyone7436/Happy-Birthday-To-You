import React, { Suspense, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'

// Import your components
import BdayBackground from './components/BdayBackground'
import CircleObjects from './components/MusicStaff'
import AnimatedMusicStaff from './components/AnimatedMusicStaff'
import CameraOrbitController from './components/CameraController'
import PoseMotionValueDetector from './components/PoseMotionValueDetector'

export default function App() {
  const bgMusic = useRef(null)
  const poseLandmarksRef = useRef(null)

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
      
      <PoseMotionValueDetector 
        onPoseUpdate={(pose) => { 
          poseLandmarksRef.current = pose.raw2DLandmarks 
        }} 
        debug={true} 
      />

      <Canvas camera={{ position: [0, -0.03, 0.1] }}>
        
        <CameraOrbitController 
          isAutoMode={true} 
          poseLandmarksRef={poseLandmarksRef}
        />
        
        <Suspense fallback={null}>
          
          <BdayBackground 
            bgMusic={bgMusic} 
            poseLandmarksRef={poseLandmarksRef}
          />
          
          {/* === DISABLED FOR DEBUGGING === */}
          {/* <CircleObjects /> */}
          
          {/* <AnimatedMusicStaff 
            position={[0, 60, 100]} 
            scale={1} 
            facing={0} 
            bgMusic={bgMusic}
          /> */}
          {/* ============================== */}

        </Suspense>
      </Canvas>
    </div>
  )
}