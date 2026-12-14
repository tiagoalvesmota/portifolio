import { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { Avatar } from './Avatar'
import { Workspace } from './Workspace'
import { store } from './store'

const BG = '#070a1f'

/** Segue o enquadramento que o GSAP interpola em store.cam, com parallax do mouse. */
function CameraRig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const look = useRef(new THREE.Vector3(store.cam.tx, store.cam.ty, store.cam.tz))
  const desired = useRef(new THREE.Vector3())
  const desiredLook = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    const c = store.cam
    const narrow = size.width / size.height < 0.9
    // no celular o texto ocupa a tela toda: centraliza o avatar e afasta a câmera
    const shiftX = narrow ? -c.tx : 0
    const back = narrow ? 1.5 : 1
    const lift = narrow ? -0.55 : 0 // olha mais abaixo → avatar sobe na tela, acima do texto
    desired.current.set(
      (c.px + shiftX) * back + store.pointer.x * 0.25,
      c.py + store.pointer.y * 0.12,
      c.pz * back,
    )
    desiredLook.current.set(c.tx + shiftX, c.ty + lift, c.tz)

    const k = 1 - Math.exp(-4 * Math.min(delta, 0.05))
    camera.position.lerp(desired.current, k)
    look.current.lerp(desiredLook.current, k)
    camera.lookAt(look.current)
  })
  return null
}

export function Scene() {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ fov: 40, near: 0.1, far: 60, position: [store.cam.px, store.cam.py, store.cam.pz] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 7, 16]} />

      <hemisphereLight args={['#bcc6ff', '#0b0f2a', 0.7]} />
      <directionalLight
        position={[3, 5, 4]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-4, 3, -3]} intensity={2.5} color="#5b63ff" />
      <pointLight position={[1.4, 2.2, 0.4]} intensity={3} distance={4} color="#5ee7ff" />

      <Suspense fallback={null}>
        <Avatar />
        <Workspace />
      </Suspense>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#090d26" roughness={1} />
      </mesh>
      <ContactShadows position={[0, 0.006, 0]} opacity={0.55} scale={5} blur={2.2} far={2} />
      <Sparkles count={70} scale={[8, 4, 6]} position={[0, 2, -1]} size={2.2} speed={0.35} color="#9aa3ff" />

      <CameraRig />
      <AdaptiveDpr pixelated />
    </Canvas>
  )
}
