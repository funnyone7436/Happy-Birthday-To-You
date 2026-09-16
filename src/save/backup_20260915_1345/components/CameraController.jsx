import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useEffect } from 'react'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three' 

const AUTO_SPIN_SPEED = 0.005;
const VERTICAL_SPEED = 0.01; 
const MANUAL_SPIN_SPEED = 0.06; 
const JUMP_SCALE = 0.2; 

const COMBO_COUNT_THRESHOLD = 5; // Jumps needed
const COMBO_WINDOW_SECONDS = 5.0; // Time window to rack up jumps
const TOP_VIEW_DURATION = 3.0; // How long the camera stays in top view

export default function CameraOrbitController({ 
  initialAngle = 0.2 * Math.PI, 
  isAutoMode = true,
  poseLandmarksRef,
  explosionCountRef 
}) {
  const { camera, gl } = useThree()
  const controlsRef = useRef()
  const keys = useRef({ ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false })

  const prevNoseY = useRef(null)
  const currentSpinSpeed = useRef(AUTO_SPIN_SPEED)

  // 🚨 NEW: Combo and timer tracking refs
  const jumpTimestamps = useRef([])
  const topViewExpirationTime = useRef(0)
  const lastProcessedExplosionCount = useRef(0)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (keys.current.hasOwnProperty(e.code)) keys.current[e.code] = true
    }
    const handleKeyUp = (e) => {
      if (keys.current.hasOwnProperty(e.code)) keys.current[e.code] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (controlsRef.current) {
        controlsRef.current.setAzimuthalAngle(initialAngle)
        controlsRef.current.update()
      }
    }, 10)
    
    return () => clearTimeout(timer)
  }, [initialAngle])

  useFrame((state, delta) => {
    const controls = controlsRef.current
    if (!controls) return

    const currentTime = state.clock.elapsedTime

    if (isAutoMode) {
      let jumpBonus = 0;

      if (poseLandmarksRef && poseLandmarksRef.current) {
        const lm = poseLandmarksRef.current;
        const nose = lm[0]; 

        if (nose && nose.visibility > 0.5) {
          if (prevNoseY.current !== null) {
            const velocity = (prevNoseY.current - nose.y) / delta;
            if (velocity > 0) {
              jumpBonus = velocity * JUMP_SCALE;
            }
          }
          prevNoseY.current = nose.y; 
        } else {
          prevNoseY.current = null; 
        }
      }

      // 🚨 NEW: Check if a new explosion/jump happened
      if (explosionCountRef && explosionCountRef.current !== lastProcessedExplosionCount.current) {
        lastProcessedExplosionCount.current = explosionCountRef.current;
        
        // Push current timestamp and filter out old ones older than 5 seconds
        jumpTimestamps.current.push(currentTime);
        jumpTimestamps.current = jumpTimestamps.current.filter(t => currentTime - t <= COMBO_WINDOW_SECONDS);

        // If threshold reached within the 5-second window, activate top view for 3 seconds
        if (jumpTimestamps.current.length >= COMBO_COUNT_THRESHOLD) {
          topViewExpirationTime.current = currentTime + TOP_VIEW_DURATION;
          jumpTimestamps.current = []; // Reset combo stack
        }
      }

      // Determine if we should currently be in top view based on the 3-second timer
      const isTopView = currentTime < topViewExpirationTime.current;

      // Target positions for normal vs top-view mode
      const targetDist = isTopView ? 500 : 0.104;
      const targetTargetY = isTopView ? 120 : 0;
      const targetPolar = isTopView ? Math.PI / 3 : 1.86; 

      // Smoothly interpolate the camera properties
      controls.target.y = THREE.MathUtils.lerp(controls.target.y, targetTargetY, 0.03);
      
      const newDist = THREE.MathUtils.lerp(controls.getDistance(), targetDist, 0.03);
      controls.minDistance = newDist;
      controls.maxDistance = newDist;

      const newPolar = THREE.MathUtils.lerp(controls.getPolarAngle(), targetPolar, 0.03);
      controls.minPolarAngle = newPolar;
      controls.maxPolarAngle = newPolar;

      const targetSpeed = AUTO_SPIN_SPEED + jumpBonus;
      currentSpinSpeed.current = THREE.MathUtils.lerp(currentSpinSpeed.current, targetSpeed, 0.1);
      controls.setAzimuthalAngle(controls.getAzimuthalAngle() + currentSpinSpeed.current);

    } else {
      if (keys.current.ArrowUp) controls.target.y += VERTICAL_SPEED
      if (keys.current.ArrowDown) controls.target.y -= VERTICAL_SPEED
      if (keys.current.ArrowLeft) controls.setAzimuthalAngle(controls.getAzimuthalAngle() + MANUAL_SPIN_SPEED)
      if (keys.current.ArrowRight) controls.setAzimuthalAngle(controls.getAzimuthalAngle() - MANUAL_SPIN_SPEED)
    }

    controls.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      args={[camera, gl.domElement]}
      enableZoom={true}
      enablePan={false}
      target={[0, 0, 0]}
    />
  )
}