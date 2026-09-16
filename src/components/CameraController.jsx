import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useEffect, useState } from 'react'
import { OrbitControls, Html } from '@react-three/drei'
import * as THREE from 'three' 

const AUTO_SPIN_SPEED = 0.005;
const VERTICAL_SPEED = 0.01; 
const MANUAL_SPIN_SPEED = 0.06; 
const JUMP_SCALE = 0.2; 

const COMBO_COUNT_THRESHOLD = 6; 
const COMBO_WINDOW_SECONDS = 5.0; 
const TOP_VIEW_DURATION = 4.0; 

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
  const currentAngle = useRef(initialAngle)

  const jumpTimestamps = useRef([])
  const topViewExpirationTime = useRef(0)
  const lastProcessedExplosionCount = useRef(0)

  const [comboMode, setComboMode] = useState('SKY_VIEW') 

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

      if (explosionCountRef && explosionCountRef.current !== lastProcessedExplosionCount.current) {
        lastProcessedExplosionCount.current = explosionCountRef.current;
        
        jumpTimestamps.current.push(currentTime);
        jumpTimestamps.current = jumpTimestamps.current.filter(t => currentTime - t <= COMBO_WINDOW_SECONDS);

        if (jumpTimestamps.current.length >= COMBO_COUNT_THRESHOLD) {
          topViewExpirationTime.current = currentTime + TOP_VIEW_DURATION;
          jumpTimestamps.current = []; 
          
          const selectedHorn = Math.random() > 0.5 ? 'Horn.mp3' : 'Horn1.mp3';
          const selectedCheer = Math.random() > 0.5 ? 'cheer.mp3' : 'cheer1.mp3';
          
          const soundsToPlay = [selectedHorn, selectedCheer];
          
          soundsToPlay.forEach(soundFile => {
            const audio = new Audio(`${import.meta.env.BASE_URL}sound/${soundFile}`);
            audio.volume = 0.5; 
            audio.play().catch(e => console.warn(`Combo audio ${soundFile} blocked:`, e));
          });
        }
      }

      const isComboActive = currentTime < topViewExpirationTime.current;

      const targetPolar = isComboActive 
        ? (comboMode === 'SKY_VIEW' ? 3.4 : 0.8) 
        : 1.86; 

      const targetDist = isComboActive 
        ? (comboMode === 'SKY_VIEW' ? 0.104 : 350) 
        : 0.104;

      const newPolar = THREE.MathUtils.lerp(controls.getPolarAngle(), targetPolar, 0.03);
      controls.minPolarAngle = newPolar;
      controls.maxPolarAngle = newPolar;

      const newDist = THREE.MathUtils.lerp(controls.getDistance(), targetDist, 0.03);
      controls.minDistance = newDist;
      controls.maxDistance = newDist;

      const targetSpeed = AUTO_SPIN_SPEED + jumpBonus;
      currentSpinSpeed.current = THREE.MathUtils.lerp(currentSpinSpeed.current, targetSpeed, 0.1);
      
      currentAngle.current += currentSpinSpeed.current;
      controls.setAzimuthalAngle(currentAngle.current);

    } else {
      if (keys.current.ArrowUp) controls.target.y += VERTICAL_SPEED
      if (keys.current.ArrowDown) controls.target.y -= VERTICAL_SPEED
      if (keys.current.ArrowLeft) {
        currentAngle.current += MANUAL_SPIN_SPEED;
        controls.setAzimuthalAngle(currentAngle.current);
      }
      if (keys.current.ArrowRight) {
        currentAngle.current -= MANUAL_SPIN_SPEED;
        controls.setAzimuthalAngle(currentAngle.current);
      }
    }

    controls.update()
  })

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        args={[camera, gl.domElement]}
        enableZoom={false} 
        enablePan={false}
        target={[0, 0, 0]}
      />

      {/* 🚨 UI UPDATE: Safe calc() math anchors the button strictly inside the viewport */}
      <Html position={[0, 0, 0]} center style={{ position: 'absolute', bottom: 'calc(-50vh - 5px)', left: 'calc(-50vw + 110px)', zIndex: 9999 }}>
        <button 
          onClick={() => setComboMode(prev => prev === 'SKY_VIEW' ? 'DIORAMA_VIEW' : 'SKY_VIEW')}
          style={{
            padding: '12px 20px',
            cursor: 'pointer',
            borderRadius: '8px',
            background: comboMode === 'SKY_VIEW' ? 'rgba(255, 10, 84, 0.9)' : 'rgba(17, 138, 178, 0.9)',
            color: '#fff',
            border: '2px solid rgba(255,255,255,0.5)',
            boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
            fontFamily: 'sans-serif',
            textAlign: 'left',
            transition: 'background 0.3s ease',
            whiteSpace: 'nowrap'
          }}
        >
          <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.8, marginBottom: '0px' }}>
            Combo Camera Mode
          </div>
          <div style={{ fontSize: '12px', fontWeight: 'bold' }}>
            {comboMode === 'SKY_VIEW' ? '🌌 Sky View (Look Up)' : '🌍 Diorama (Zoom Out)'}
          </div>
        </button>
      </Html>
    </>
  )
}