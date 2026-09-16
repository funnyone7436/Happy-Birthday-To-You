import React, { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import beatData from './beat_data_final.json' 

const COLOR_PALETTE = ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1', '#fbb1bd', '#ffd166', '#06d6a0', '#118ab2']

export default function AnimatedMusicStaff({ scale, facing, position, bgMusic }) {
  const musicStaffModel = useGLTF(`${import.meta.env.BASE_URL}glb/musicStaff.glb`)
  const activeParts = useRef([])
  const staffMaterials = useRef([])

  // Color change tracking variables
  const lastColorChangeTime = useRef(0)
  const currentColor = useRef(new THREE.Color(COLOR_PALETTE[0]))
  const targetColor = useRef(new THREE.Color(COLOR_PALETTE[1]))

  useEffect(() => {
    const parts = []
    const materialsSet = new Set()
    
    let minX = Infinity
    let maxX = -Infinity
    
    musicStaffModel.scene.traverse((child) => {
      const name = child.name || ""
      const isTarget = name.includes('Note') || name.includes('Clef') || name.includes('Beam')
      const hasNoteParent = child.parent && child.parent.name.includes('Note')
      
      if (isTarget && !hasNoteParent) {
        if (child.position.x < minX) minX = child.position.x
        if (child.position.x > maxX) maxX = child.position.x
      }
    })

    let indexCounter = 0;

    musicStaffModel.scene.traverse((child) => {
      if (child.isMesh) {
        // Collect materials so we can tint them over time
        if (child.material) {
          materialsSet.add(child.material)
        }

        const name = child.name || ""
        const isTarget = name.includes('Note') || name.includes('Clef') || name.includes('Beam')
        const hasNoteParent = child.parent && child.parent.name.includes('Note')
        
        if (isTarget && !hasNoteParent) {
          const percentX = (child.position.x - minX) / (maxX - minX || 1)
          const bandIndex = Math.floor(percentX * 11)

          parts.push({
            mesh: child,
            baseY: child.position.y,
            baseRotY: child.rotation.y,
            bandIndex: bandIndex,
            uniqueFactor: 0.5 + (indexCounter % 7) * 0.1, 
            phaseOffset: indexCounter * 0.5 
          })

          indexCounter++;
        }
      }
    })
    
    activeParts.current = parts
    staffMaterials.current = Array.from(materialsSet)
  }, [musicStaffModel])

  useFrame((state) => {
    const time = state.clock.elapsedTime

    // --- COLOR CHANGE LOGIC (Every 10 seconds) ---
    if (time - lastColorChangeTime.current > 3) {
      lastColorChangeTime.current = time
      
      // Pick a random color from your palette that is different from the current target
      let randomHex = COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)]
      targetColor.current.set(randomHex)
    }

    // Smoothly transition (lerp) the colors so it changes quickly yet fluidly
    currentColor.current.lerp(targetColor.current, 0.05)
    staffMaterials.current.forEach(mat => {
      if (mat.color) {
        mat.color.copy(currentColor.current)
      }
    })
    // ---------------------------------------------

    const audioTime = bgMusic?.current ? bgMusic.current.currentTime : 0
    const timeIndex = Math.floor(audioTime * (22050 / 512)) 
    const currentFrame = beatData[timeIndex] || beatData[beatData.length - 1]

    if (!currentFrame) return

    activeParts.current.forEach((part) => {
      const bandStrength = currentFrame.bands[part.bandIndex] || 0
      const beatIntensity = currentFrame.audio.beat || 0

      const rawEnergy = (bandStrength * 0.4) + (beatIntensity * 0.6)
      const jumpStrength = Math.min(rawEnergy * part.uniqueFactor, 1.8)

      part.mesh.position.y = part.baseY + (jumpStrength * 1.5)
      part.mesh.rotation.y = part.baseRotY + Math.sin(time * 3 + part.phaseOffset) * (0.2 + jumpStrength * 0.1)
    })
  })

  return (
    <group position={position} rotation={[0, facing, 0]} scale={[scale, scale, scale]}>
      <primitive object={musicStaffModel.scene} />
    </group>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}glb/musicStaff.glb`)