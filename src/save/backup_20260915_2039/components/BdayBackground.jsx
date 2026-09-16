import React, { useRef, useMemo, useEffect } from 'react'
import { useLoader, useFrame } from '@react-three/fiber'
import { useGLTF, Clone } from '@react-three/drei'
import * as THREE from 'three'

// 1. COMPONENT: Confetti Popper (Upgraded with Round-Robin Object Pool)
function ConfettiSystem({ triggerRef }) {
  // 🚨 UPDATED: Pool size adjusted to hold exactly 5 jumps of your preferred counts
  const poolSize = 1000 
  const sparklePoolSize = 250 
  
  // 🚨 UPDATED: Exactly 200 confetti and 50 sparkles per jump
  const particlesPerPop = 200
  const sparklesPerPop = 50
  
  const meshRef = useRef()
  const sparkleRef = useRef()
  
  const particles = useRef([])
  const sparkles = useRef([])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const popIndex = useRef(0)
  const sparklePopIndex = useRef(0)

  const colors = ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1', '#fbb1bd', '#ffd166', '#06d6a0', '#118ab2', '#ffffff']
  const sparkleColors = ['#ffffff', '#fff9c4', '#ffeb3b'] 

  useEffect(() => {
    particles.current = Array.from({ length: poolSize }).map(() => ({ active: false }))
    sparkles.current = Array.from({ length: sparklePoolSize }).map(() => ({ active: false }))

    const defaultColor = new THREE.Color('#ffffff')
    
    for (let i = 0; i < poolSize; i++) {
      if (meshRef.current) {
        meshRef.current.setColorAt(i, defaultColor)
        dummy.position.set(0, -9999, 0)
        dummy.updateMatrix()
        meshRef.current.setMatrixAt(i, dummy.matrix)
      }
    }
    if (meshRef.current) {
      meshRef.current.instanceColor.needsUpdate = true
      meshRef.current.instanceMatrix.needsUpdate = true
    }

    for (let i = 0; i < sparklePoolSize; i++) {
      if (sparkleRef.current) {
        sparkleRef.current.setColorAt(i, defaultColor)
        dummy.position.set(0, -9999, 0)
        dummy.updateMatrix()
        sparkleRef.current.setMatrixAt(i, dummy.matrix)
      }
    }
    if (sparkleRef.current) {
      sparkleRef.current.instanceColor.needsUpdate = true
      sparkleRef.current.instanceMatrix.needsUpdate = true
    }
  }, [poolSize, sparklePoolSize, dummy])

  const explode = () => {
    if (!meshRef.current || !sparkleRef.current) return

    for (let i = 0; i < particlesPerPop; i++) {
      const idx = (popIndex.current + i) % poolSize
      const p = particles.current[idx]

      const color = new THREE.Color(colors[Math.floor(Math.random() * colors.length)])
      meshRef.current.setColorAt(idx, color)

      const angle = Math.random() * Math.PI * 2
      const distance = Math.random() * 80
      const x = Math.cos(angle) * distance
      const z = Math.sin(angle) * distance

      p.active = true
      p.position = new THREE.Vector3(x, -50, z)
      p.velocity = new THREE.Vector3((Math.random() - 0.5) * 500, Math.random() * 250 + 150, (Math.random() - 0.5) * 500)
      p.rotation = new THREE.Vector3(Math.random() * Math.PI, Math.random() * Math.PI, 0)
      p.rotSpeed = new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20)

      dummy.position.copy(p.position)
      dummy.scale.set(1, 1, 1)
      dummy.rotation.set(p.rotation.x, p.rotation.y, p.rotation.z)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(idx, dummy.matrix)
    }
    meshRef.current.instanceColor.needsUpdate = true
    meshRef.current.instanceMatrix.needsUpdate = true
    
    popIndex.current = (popIndex.current + particlesPerPop) % poolSize

    for (let i = 0; i < sparklesPerPop; i++) {
      const idx = (sparklePopIndex.current + i) % sparklePoolSize
      const s = sparkles.current[idx]

      const sColor = new THREE.Color(sparkleColors[Math.floor(Math.random() * sparkleColors.length)])
      sparkleRef.current.setColorAt(idx, sColor)

      const sAngle = Math.random() * Math.PI * 2
      const sDistance = 40 + (Math.random() * 80)
      const sX = Math.cos(sAngle) * sDistance
      const sZ = Math.sin(sAngle) * sDistance

      s.active = true
      s.position = new THREE.Vector3(sX, -30 + (Math.random() * 40), sZ)
      s.velocity = new THREE.Vector3((Math.random() - 0.5) * 400, Math.random() * 300, (Math.random() - 0.5) * 400)
      s.scale = 0.1
      s.maxScale = Math.random() * 4 + 2
      s.scaleSpeed = Math.random() * 20 + 15

      dummy.position.copy(s.position)
      dummy.rotation.set(Math.random(), Math.random(), 0)
      dummy.scale.set(s.scale, s.scale, s.scale)
      dummy.updateMatrix()
      sparkleRef.current.setMatrixAt(idx, dummy.matrix)
    }
    sparkleRef.current.instanceColor.needsUpdate = true
    sparkleRef.current.instanceMatrix.needsUpdate = true
    sparklePopIndex.current = (sparklePopIndex.current + sparklesPerPop) % sparklePoolSize
  }

  useEffect(() => {
    if (triggerRef) triggerRef.current = explode
  }, [triggerRef])

  useFrame((state, delta) => {
    if (!meshRef.current || !sparkleRef.current) return

    const safeDelta = Math.min(delta, 0.032)

    particles.current.forEach((p, i) => {
      if (!p.active) return
      
      if (p.position.y < -350) {
        p.active = false 
        dummy.position.set(0, -9999, 0)
      } else {
        p.velocity.y -= 60 * safeDelta 
        p.velocity.x *= 0.98 
        p.velocity.y *= 0.96 
        p.velocity.z *= 0.98

        p.position.addScaledVector(p.velocity, safeDelta)
        p.rotation.x += p.rotSpeed.x * safeDelta
        p.rotation.y += p.rotSpeed.y * safeDelta
        p.rotation.z += p.rotSpeed.z * safeDelta

        dummy.position.copy(p.position)
        dummy.scale.set(1, 1, 1) 
        dummy.rotation.set(p.rotation.x, p.rotation.y, p.rotation.z)
      }
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true

    sparkles.current.forEach((s, i) => {
      if (!s.active) return
      
      if (s.position.y < -350) {
        s.active = false 
        dummy.position.set(0, -9999, 0)
      } else {
        s.velocity.y -= 50 * safeDelta
        s.velocity.x *= 0.95 
        s.velocity.y *= 0.95 
        s.velocity.z *= 0.95

        s.position.addScaledVector(s.velocity, safeDelta)

        s.scale += s.scaleSpeed * safeDelta
        if (s.scale > s.maxScale) {
          s.scale = s.maxScale
          s.scaleSpeed *= -1 
        }

        const currentScale = Math.max(0, s.scale)
        dummy.position.copy(s.position)
        dummy.scale.set(currentScale, currentScale, currentScale)
        dummy.rotation.set(s.rotation?.x || 0, s.rotation?.y || 0, 0)
      }
      dummy.updateMatrix()
      sparkleRef.current.setMatrixAt(i, dummy.matrix)
    })
    sparkleRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh ref={meshRef} args={[null, null, poolSize]} frustumCulled={false} renderOrder={999}>
        <planeGeometry args={[4, 3]} />
        <meshBasicMaterial side={THREE.DoubleSide} depthTest={false} transparent={true} />
      </instancedMesh>
      
      <instancedMesh ref={sparkleRef} args={[null, null, sparklePoolSize]} frustumCulled={false} renderOrder={999}>
        <boxGeometry args={[4, 4, 4]} />
        <meshBasicMaterial toneMapped={false} depthTest={false} transparent={true} />
      </instancedMesh>
    </group>
  )
}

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

// 🚨 NEW: Accept explosionCountRef from App.jsx
export default function BdayBackground({ bgMusic, poseLandmarksRef, explosionCountRef }) {
  const triggerConfettiRef = useRef(null)
  const prevNoseY = useRef(null)
  const lastJumpTime = useRef(0)
  const hasMusicStarted = useRef(false)

  const triggerJumpAction = () => {
    // 🚨 NEW: Count the jump!
    if (explosionCountRef) {
      explosionCountRef.current += 1
    }

    if (bgMusic?.current && !hasMusicStarted.current) {
      bgMusic.current.play().catch(e => console.warn("Audio play blocked:", e))
      hasMusicStarted.current = true
    }

    const randomSoundIndex = Math.floor(Math.random() * 5) 
    const popperAudio = new Audio(`${import.meta.env.BASE_URL}sound/popper_${randomSoundIndex}.mp3`)
    popperAudio.volume = 0.4
    popperAudio.play().catch(e => console.warn("Popper audio blocked:", e))

    if (triggerConfettiRef.current) {
      triggerConfettiRef.current()
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    window.addEventListener('click', triggerJumpAction, { signal: controller.signal })
    return () => controller.abort()
  }, [])

  useFrame((state, delta) => {
    if (!poseLandmarksRef || !poseLandmarksRef.current) return

    const safeDelta = Math.max(delta, 0.016)
    const landmarks = poseLandmarksRef.current
    const nose = landmarks[0] 

    if (nose && (nose.visibility === undefined || nose.visibility > 0.4)) {
      if (prevNoseY.current !== null) {
        const currentVelocity = (prevNoseY.current - nose.y) / safeDelta
        const currentTime = state.clock.elapsedTime
        
        if (currentVelocity > 0.45 && currentTime - lastJumpTime.current > 0.8) {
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
      <ambientLight intensity={3} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} />

      <mesh scale={[-1, 1, 1]} rotation={[0, Math.PI / 2, 0]} renderOrder={-2}>
        <sphereGeometry args={[200, 32, 32]} />
        <meshBasicMaterial map={textureBack} side={THREE.BackSide} toneMapped={false} transparent={true} depthWrite={false} />
      </mesh>

      <ConfettiSystem triggerRef={triggerConfettiRef} />

      <Balloons count={100} />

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