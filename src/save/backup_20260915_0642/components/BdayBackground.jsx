import React, { useRef, useMemo, useEffect } from 'react'
import { useLoader, useFrame } from '@react-three/fiber'
import { useGLTF, Clone } from '@react-three/drei'
import * as THREE from 'three'

// 1. COMPONENT: Confetti Popper with imperative trigger
function ConfettiSystem({ triggerRef }) {
  const count = 300 
  const sparkleCount = 80 
  
  const meshRef = useRef()
  const sparkleRef = useRef()
  
  const particles = useRef([])
  const sparkles = useRef([])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const colors = ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1', '#fbb1bd', '#ffd166', '#06d6a0', '#118ab2', '#ffffff']
  const sparkleColors = ['#ffffff', '#fff9c4', '#ffeb3b'] 

  // Reset & fire function
  const explode = () => {
    if (!meshRef.current || !sparkleRef.current) return

    particles.current = Array.from({ length: count }).map((_, i) => {
      const color = new THREE.Color(colors[Math.floor(Math.random() * colors.length)])
      meshRef.current.setColorAt(i, color)

      const angle = Math.random() * Math.PI * 2
      const distance = Math.random() * 60
      const x = Math.cos(angle) * distance
      const z = Math.sin(angle) * distance

      return {
        active: true,
        position: new THREE.Vector3(x, -20, z), 
        velocity: new THREE.Vector3((Math.random() - 0.5) * 450, Math.random() * 260 + 180, (Math.random() - 0.5) * 450),
        rotation: new THREE.Vector3(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        rotSpeed: new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20)
      }
    })
    meshRef.current.instanceColor.needsUpdate = true

    sparkles.current = Array.from({ length: sparkleCount }).map((_, i) => {
      const sColor = new THREE.Color(sparkleColors[Math.floor(Math.random() * sparkleColors.length)])
      sparkleRef.current.setColorAt(i, sColor)

      const sAngle = Math.random() * Math.PI * 2
      const sDistance = 30 + (Math.random() * 60)
      const sX = Math.cos(sAngle) * sDistance
      const sZ = Math.sin(sAngle) * sDistance

      return {
        active: true,
        position: new THREE.Vector3(sX, -10 + (Math.random() * 30), sZ), 
        velocity: new THREE.Vector3((Math.random() - 0.5) * 350, Math.random() * 280, (Math.random() - 0.5) * 350),
        scale: 0.1,
        maxScale: Math.random() * 4 + 2, 
        scaleSpeed: Math.random() * 20 + 15 
      }
    })
    sparkleRef.current.instanceColor.needsUpdate = true
  }

  // Expose trigger to parent
  useEffect(() => {
    if (triggerRef) {
      triggerRef.current = explode
    }
  }, [triggerRef])

  useFrame((state, delta) => {
    if (!meshRef.current || !sparkleRef.current) return

    particles.current.forEach((p, i) => {
      if (!p.active) return
      if (p.position.y < -200) {
        p.active = false
        dummy.position.set(0, -9999, 0)
        dummy.updateMatrix()
        meshRef.current.setMatrixAt(i, dummy.matrix)
        return
      }

      p.velocity.y -= 180 * delta
      p.velocity.x *= 0.96 
      p.velocity.z *= 0.96

      p.position.addScaledVector(p.velocity, delta)
      p.rotation.x += p.rotSpeed.x * delta
      p.rotation.y += p.rotSpeed.y * delta
      p.rotation.z += p.rotSpeed.z * delta

      dummy.position.copy(p.position)
      dummy.scale.set(1, 1, 1) 
      dummy.rotation.set(p.rotation.x, p.rotation.y, p.rotation.z)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true

    sparkles.current.forEach((s, i) => {
      if (!s.active) return
      if (s.position.y < -200) {
        s.active = false
        dummy.position.set(0, -9999, 0)
        dummy.updateMatrix()
        sparkleRef.current.setMatrixAt(i, dummy.matrix)
        return
      }

      s.velocity.y -= 150 * delta
      s.velocity.x *= 0.93 
      s.velocity.z *= 0.93

      p.position?.addScaledVector(s.velocity, delta)

      s.scale += s.scaleSpeed * delta
      if (s.scale > s.maxScale) {
        s.scale = s.maxScale
        s.scaleSpeed *= -1 
      }

      const currentScale = Math.max(0, s.scale)
      dummy.position.copy(s.position)
      dummy.scale.set(currentScale, currentScale, currentScale)
      dummy.updateMatrix()
      sparkleRef.current.setMatrixAt(i, dummy.matrix)
    })
    sparkleRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group renderOrder={999}>
      <instancedMesh ref={meshRef} args={[null, null, count]} frustumCulled={false}>
        <planeGeometry args={[4, 3]} />
        <meshBasicMaterial side={THREE.DoubleSide} depthTest={false} />
      </instancedMesh>
      
      <instancedMesh ref={sparkleRef} args={[null, null, sparkleCount]} frustumCulled={false}>
        <boxGeometry args={[4, 4, 4]} />
        <meshBasicMaterial toneMapped={false} depthTest={false} />
      </instancedMesh>
    </group>
  )
}

// 2. COMPONENT: Balloons 
function Balloons({ count = 80 }) {
  const gltf1 = useGLTF(`${import.meta.env.BASE_URL}glb/Balloon_OliveGreen.glb`)
  const gltf2 = useGLTF(`${import.meta.env.BASE_URL}glb/Balloon_PlumPurple.glb`)
  const gltf3 = useGLTF(`${import.meta.env.BASE_URL}glb/Balloon_RedOrange.glb`)
  const gltf4 = useGLTF(`${import.meta.env.BASE_URL}glb/Balloon_SoftPeach.glb`)
  const gltf5 = useGLTF(`${import.meta.env.BASE_URL}glb/Balloon_WarmYellow.glb`)
  const gltf6 = useGLTF(`${import.meta.env.BASE_URL}glb/Balloon_WatercolorBlue.glb`)
  
  const models = [gltf1, gltf2, gltf3, gltf4, gltf5, gltf6]
  const groupRef = useRef()

  const balloonData = useMemo(() => {
    const data = []
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2 
      const randomRadius = 125 + Math.random() * 65 

      const x = Math.cos(angle) * randomRadius
      const z = Math.sin(angle) * randomRadius
      const y = (Math.random() - 0.5) * 440 
      
      const modelIndex = Math.floor(Math.random() * models.length)
      const spinSpeed = (Math.random() - 0.5) * 3 
      const floatSpeed = 10 + (Math.random() * 20) 
      
      data.push({ x, y, z, modelIndex, spinSpeed, floatSpeed })
    }
    return data
  }, [count, models.length])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    groupRef.current.children.forEach((balloon, i) => {
      balloon.position.y += delta * balloonData[i].floatSpeed 
      balloon.rotation.y += delta * balloonData[i].spinSpeed
      
      if (balloon.position.y > 220) {
        balloon.position.y = -220 
      }
    })
  })

  return (
    <group ref={groupRef}>
      {balloonData.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]} scale={[5, 5, 5]}>
          <Clone object={models[b.modelIndex].scene} />
        </group>
      ))}
    </group>
  )
}

// 3. Main Background Component
export default function BdayBackground({ bgMusic, poseLandmarksRef }) {
  const triggerConfettiRef = useRef(null)
  const prevNoseY = useRef(null)
  const lastJumpTime = useRef(0)
  const hasMusicStarted = useRef(false)

  const triggerJumpAction = () => {
    // 1. Play background track on FIRST jump only
    if (bgMusic?.current && !hasMusicStarted.current) {
      bgMusic.current.play().catch(e => console.warn("Audio play blocked:", e))
      hasMusicStarted.current = true
    }

    // 2. Play popper audio on every jump
    const randomSoundIndex = Math.floor(Math.random() * 5) 
    const popperAudio = new Audio(`${import.meta.env.BASE_URL}sound/popper_${randomSoundIndex}.mp3`)
    popperAudio.volume = 0.4
    popperAudio.play().catch(e => console.warn("Popper audio blocked:", e))

    // 3. Trigger confetti system directly
    if (triggerConfettiRef.current) {
      triggerConfettiRef.current()
    }
  }

  // Monitor Pose Jump Velocity
  useFrame((state, delta) => {
    if (!poseLandmarksRef || !poseLandmarksRef.current) return

    const landmarks = poseLandmarksRef.current
    const nose = landmarks[0] 

    if (nose && (nose.visibility === undefined || nose.visibility > 0.4)) {
      if (prevNoseY.current !== null) {
        // MediaPipe Y: 0 is top, 1 is bottom. Moving up means prevY - nose.y > 0
        const velocity = (prevNoseY.current - nose.y) / delta
        const currentTime = state.clock.elapsedTime
        
        if (velocity > 0.45 && currentTime - lastJumpTime.current > 0.8) {
          console.log("💥 JUMP SUCCESS! Confetti fired! Velocity:", velocity.toFixed(3))
          lastJumpTime.current = currentTime
          triggerJumpAction()
        }
      }
      prevNoseY.current = nose.y
    } else {
      prevNoseY.current = null
    }
  })

  const [textureFront, textureBack] = useLoader(
    THREE.TextureLoader, 
    [
      `${import.meta.env.BASE_URL}images/frame_8k_Bday_Front_1200.png`,
      `${import.meta.env.BASE_URL}images/frame_8k_Bday_Back_1200.png`
    ]
  )
  
  textureFront.colorSpace = THREE.SRGBColorSpace 
  textureBack.colorSpace = THREE.SRGBColorSpace 

  return (
    <group>
      <ambientLight intensity={2} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} />

      <mesh scale={[-1, 1, 1]} rotation={[0, Math.PI / 2, 0]} renderOrder={-2}>
        <sphereGeometry args={[200, 32, 32]} />
        <meshBasicMaterial map={textureBack} side={THREE.BackSide} toneMapped={false} transparent={true} depthWrite={false} />
      </mesh>

      <ConfettiSystem triggerRef={triggerConfettiRef} />

      <Balloons count={80} />

      <mesh scale={[-1, 1, 1]} rotation={[0, Math.PI / 2, 0]} renderOrder={1}>
        <sphereGeometry args={[120, 32, 32]} />
        <meshBasicMaterial map={textureFront} side={THREE.BackSide} toneMapped={false} transparent={true} depthWrite={false} />
      </mesh>
    </group>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}glb/Balloon_OliveGreen.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/Balloon_PlumPurple.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/Balloon_RedOrange.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/Balloon_SoftPeach.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/Balloon_WarmYellow.glb`)
useGLTF.preload(`${import.meta.env.BASE_URL}glb/Balloon_WatercolorBlue.glb`)