import React, { useRef, useEffect } from 'react'
import { useGLTF, Clone, useAnimations } from '@react-three/drei'

// WRAPPER: For the circular objects (keeps them playing baked animations)
function AnimatedItem({ model, scale, facing, animOffset = 0 }) {
  const groupRef = useRef()
  const { actions, names } = useAnimations(model.animations, groupRef)

  useEffect(() => {
    names.forEach((animName) => {
      const action = actions[animName]
      if (action) {
        action.reset().play()
        
        // 🚨 NEW: Fast-forward the animation by the offset to desync it
        if (animOffset > 0) {
          action.time = animOffset
        }
      }
    })
  }, [actions, names, animOffset])

  return (
    <group ref={groupRef} rotation={[0, facing, 0]} scale={[scale, scale, scale]}>
      <Clone object={model.scene} />
    </group>
  )
}

// MAIN COMPONENT: Just the circle objects now
export default function CircleObjects({ showDebug = false }) {
  const m1 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Alarm_Clock_Body.glb`)
  const m2 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Drum.glb`)
  const m3 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/lemomTree.glb`)
  const m4 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/partyHat.glb`)
  const m6 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Rocket_Body.glb`)
  const m7 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Rubiks_Cube_Root.glb`)
  const m8 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Stylized_Globe_Group.glb`)
  
  const m5 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Pinwheel.glb`)
  const m9 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Pinwheel_Hub1.glb`)
  const m10 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Pinwheel_Hub2.glb`)
  const m11 = useGLTF(`${import.meta.env.BASE_URL}glb/circle/Pinwheel_Hub3.glb`)

  const items = [
    { model: m1, angle: 178,  radius: 120,  height: -10, scale: 2, facing: 90 },
    { model: m2, angle: 150,  radius: 140,  height: -7, scale: 3, facing: 120 },
    { model: m3, angle: 53,   radius: 130,  height: 24, scale: 1.6, facing: 50 },
    { model: m4, angle: 242,  radius: 114,  height: -5, scale: 1.8, facing: 45 },
    { model: m6, angle: 236,  radius: 124,  height: 20, scale: 3, facing: 30 },
    { model: m7, angle: 192,  radius: 80,   height: -4, scale: 1, facing: 270 },
    { model: m8, angle: 183,  radius: 120,  height: 2.6, scale: 7, facing: 90 },
    
    // 🚨 NEW: Added staggered animOffsets to break the sync
    { model: m5, angle: 291,  radius: 110,  height: -6, scale: 1.5, facing: -10, animOffset: 0 },
    { model: m9, angle: 284,  radius: 110,  height: -4, scale: 0.9, facing: 0, animOffset: 0.35 },
    { model: m10, angle: 287, radius: 110,  height: -5, scale: 0.8, facing: 0, animOffset: 0.85 },
    { model: m11, angle: 279, radius: 110,  height: -7, scale: 1.6, facing: 0, animOffset: 1.4 },
  ]

  return (
    <group>
      {items.map((item, i) => {
        const posRadians = item.angle * (Math.PI / 180)
        const x = Math.cos(posRadians) * item.radius
        const z = Math.sin(posRadians) * item.radius
        const facingRadians = item.facing * (Math.PI / 180)

        return (
          <group key={i} position={[x, item.height, z]}>
            {showDebug && (
              <mesh>
                <sphereGeometry args={[2, 8, 8]} />
                <meshBasicMaterial color="red" wireframe={true} />
                <axesHelper args={[15]} />
              </mesh>
            )}
            <AnimatedItem 
              model={item.model} 
              scale={item.scale} 
              facing={facingRadians} 
              animOffset={item.animOffset || 0} 
            />
          </group>
        )
      })}
    </group>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Alarm_Clock_Body.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Drum.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/lemomTree.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/partyHat.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Pinwheel.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Rocket_Body.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Rubiks_Cube_Root.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Stylized_Globe_Group.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Pinwheel_Hub1.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Pinwheel_Hub2.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/circle/Pinwheel_Hub3.glb`)