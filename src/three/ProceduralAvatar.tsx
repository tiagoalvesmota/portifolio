import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { SECTIONS, store, type AvatarAction } from './store'

/**
 * Avatar feito em código: uma hierarquia de juntas (quadril → coluna → pescoço → cabeça,
 * ombros → antebraços → mãos → dedos, coxas → canelas) animada por poses procedurais.
 * Inclui olhos que piscam e seguem o mouse, dedos que fecham/abrem conforme a pose,
 * tronco com silhueta anatômica e texturas geradas em canvas (cabelo, barba, camisa, jeans).
 * É o "plano B" enquanto public/models/avatar.fbx (Mixamo) não existir.
 */

const JOINTS = [
  'hips', 'spine', 'neck', 'head',
  'rUpper', 'rFore', 'rHand', 'lUpper', 'lFore', 'lHand',
  'rThigh', 'rShin', 'lThigh', 'lShin',
] as const
type Joint = (typeof JOINTS)[number]
type V3 = [number, number, number]
type Pose = Partial<Record<Joint, V3>>
/** Quanto cada mão fecha (0 aberta … 1 punho) e o indicador separadamente. */
type Grip = { r: number; rIndex: number; l: number; lIndex: number }

const COLORS = {
  skin: '#e2ab8b',
  cheek: '#e59a86',
  lips: '#c27566',
  hair: '#5a381f',
  beard: '#61401f',
  shirt: '#7a2431',
  jeans: '#2a3652',
  belt: '#2a1d16',
  shoes: '#121216',
  sole: '#e8e8ec',
  iris: '#6a3a16',
}

// ---------------------------------------------------------------- poses

function base(t: number): Pose {
  const b = Math.sin(t * 1.6)
  return {
    hips: [0, 0, 0],
    spine: [0.02 * b, 0, 0],
    neck: [0, 0, 0],
    head: [0, 0, 0],
    rUpper: [0.05, 0, -0.1],
    rFore: [-0.2, 0, 0],
    rHand: [0, 0.2, 0],
    lUpper: [0.05, 0, 0.1],
    lFore: [-0.2, 0, 0],
    lHand: [0, -0.2, 0],
    rThigh: [0, 0, 0.02],
    rShin: [0, 0, 0],
    lThigh: [0, 0, -0.02],
    lShin: [0, 0, 0],
  }
}

function poseFor(action: AvatarAction, t: number): { pose: Pose; grip: Grip } {
  const p = base(t)
  const grip: Grip = { r: 0.35, rIndex: 0.3, l: 0.35, lIndex: 0.3 }
  switch (action) {
    case 'wave': {
      const w = Math.sin(t * 9)
      p.rUpper = [-0.15, 0.1, -2.55]
      p.rFore = [0, 0, -0.35 + 0.45 * w]
      p.rHand = [0, -1.45, 0.12 * w]
      p.head = [0.02, -0.12, 0.08]
      p.spine = [0.02, -0.05, 0.04 + 0.02 * Math.sin(t * 4.5)]
      grip.r = 0.05
      grip.rIndex = 0.02
      break
    }
    case 'type': {
      const a = Math.sin(t * 16)
      const b = Math.sin(t * 13 + 1.7)
      p.spine = [0.14, 0, 0]
      p.head = [0.32, 0.03 * Math.sin(t * 0.7), 0]
      p.rUpper = [-0.48, 0, 0.16]
      p.lUpper = [-0.48, 0, -0.16]
      p.rFore = [-1.1 + 0.07 * a, 0.18, 0]
      p.lFore = [-1.1 + 0.07 * b, -0.18, 0]
      // palmas viradas para o teclado
      p.rHand = [0, 1.4, 0.12 * a]
      p.lHand = [0, -1.4, -0.12 * b]
      grip.r = 0.45 + 0.2 * a
      grip.rIndex = 0.35 + 0.25 * b
      grip.l = 0.45 + 0.2 * b
      grip.lIndex = 0.35 + 0.25 * a
      break
    }
    case 'point': {
      const s = Math.sin(t * 2.5)
      p.rUpper = [-1.8 + 0.06 * s, 0, -0.12]
      p.rFore = [-0.1, 0, 0]
      p.rHand = [0, 0, 0]
      p.lUpper = [0.05, 0, 0.45]
      p.lFore = [-1.5, 0, 0]
      p.head = [-0.08, 0.05, 0]
      p.spine = [0, 0.08, 0]
      grip.r = 1
      grip.rIndex = 0
      grip.l = 0.7
      grip.lIndex = 0.7
      break
    }
    case 'present': {
      const s = Math.sin(t * 2.1)
      const c = Math.sin(t * 2.4 + 1.3)
      p.rUpper = [-0.4 + 0.15 * s, 0, -0.3]
      p.lUpper = [-0.4 + 0.15 * c, 0, 0.3]
      p.rFore = [-1.15 + 0.25 * c, 0.3, 0]
      p.lFore = [-1.15 + 0.25 * s, -0.3, 0]
      p.rHand = [0, -0.6, 0]
      p.lHand = [0, 0.6, 0]
      p.head = [0.05 * Math.sin(t * 3), 0.18 * Math.sin(t * 0.8), 0]
      grip.r = 0.15
      grip.rIndex = 0.1
      grip.l = 0.15
      grip.lIndex = 0.1
      break
    }
    case 'think': {
      p.rUpper = [-0.55, 0, 0.38]
      p.rFore = [-2.35, 0, 0]
      p.rHand = [-0.2, 0.6, 0]
      p.lUpper = [-0.35, 0, -0.32]
      p.lFore = [-1.55, 0, 0]
      p.head = [-0.12 + 0.03 * Math.sin(t * 0.9), 0.1, 0.12]
      p.hips = [0, 0, 0.03]
      p.lThigh = [0, 0, -0.08]
      grip.r = 0.85
      grip.rIndex = 0.3
      grip.l = 0.6
      grip.lIndex = 0.6
      break
    }
  }
  return { pose: p, grip }
}

// ---------------------------------------------------------------- texturas

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat = 1, srgb = true) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d')!, size)
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** Fios curtos aleatórios: serve para cabelo e barba (cor + relevo). */
function strands(base: string, light: string, count: number, len: number) {
  return (g: CanvasRenderingContext2D, s: number) => {
    g.fillStyle = base
    g.fillRect(0, 0, s, s)
    g.lineWidth = 1.2
    for (let i = 0; i < count; i++) {
      const x = Math.random() * s
      const y = Math.random() * s
      const a = Math.PI / 2 + (Math.random() - 0.5) * 0.9
      g.strokeStyle = Math.random() > 0.55 ? light : 'rgba(0,0,0,0.55)'
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len)
      g.stroke()
    }
  }
}

function useTextures() {
  return useMemo(() => {
    const shirt = canvasTexture(
      256,
      (g, s) => {
        g.fillStyle = COLORS.shirt
        g.fillRect(0, 0, s, s)
        // malha piquet: pontinhos claros e escuros alternados
        for (let y = 0; y < s; y += 3) {
          for (let x = (y / 3) % 2 ? 1.5 : 0; x < s; x += 3) {
            g.fillStyle = Math.random() > 0.5 ? 'rgba(255,190,200,0.07)' : 'rgba(0,0,0,0.12)'
            g.fillRect(x, y, 1.5, 1.5)
          }
        }
      },
      3,
    )
    const denim = canvasTexture(
      256,
      (g, s) => {
        g.fillStyle = COLORS.jeans
        g.fillRect(0, 0, s, s)
        for (let i = 0; i < 4000; i++) {
          g.fillStyle = Math.random() > 0.5 ? 'rgba(160,180,230,0.12)' : 'rgba(0,0,10,0.2)'
          g.fillRect(Math.random() * s, Math.random() * s, 3, 1)
        }
      },
      2,
    )
    const hair = canvasTexture(256, strands(COLORS.hair, 'rgba(170,120,75,0.55)', 2600, 7), 2)
    const beard = canvasTexture(256, strands(COLORS.beard, 'rgba(175,125,80,0.5)', 3200, 5), 2)
    const hairBump = canvasTexture(256, strands('#777', '#fff', 2600, 7), 2, false)
    const beardBump = canvasTexture(256, strands('#777', '#fff', 3200, 5), 2, false)
    const skin = canvasTexture(
      128,
      (g, s) => {
        g.fillStyle = '#808080'
        g.fillRect(0, 0, s, s)
        for (let i = 0; i < 1500; i++) {
          const v = 110 + Math.random() * 40
          g.fillStyle = `rgb(${v},${v},${v})`
          g.fillRect(Math.random() * s, Math.random() * s, 1, 1)
        }
      },
      4,
      false,
    )
    return { shirt, denim, hair, beard, hairBump, beardBump, skin }
  }, [])
}

// ---------------------------------------------------------------- geometrias anatômicas

/** Perfil do tronco (raio, altura) — quadril, cintura, peito, ombros, base do pescoço. */
const TORSO_PROFILE: [number, number][] = [
  [0.001, 0],
  [0.14, 0.0],
  [0.152, 0.05],
  [0.158, 0.15],
  [0.163, 0.24],
  [0.176, 0.34],
  [0.182, 0.4],
  [0.17, 0.45],
  [0.13, 0.5],
  [0.07, 0.535],
  [0.001, 0.54],
]

const PELVIS_PROFILE: [number, number][] = [
  [0.001, -0.075],
  [0.1, -0.07],
  [0.14, -0.045],
  [0.152, 0.0],
  [0.15, 0.08],
  [0.001, 0.08],
]

function lathe(profile: [number, number][], segments = 40) {
  return new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  )
}

/** Membro afunilado (raio de cima → raio de baixo), com pivô no topo, crescendo para -y. */
function Limb({ top, bottom, length, material }: { top: number; bottom: number; length: number; material: THREE.Material }) {
  return (
    <group>
      <mesh material={material} position={[0, -length / 2, 0]} castShadow>
        <cylinderGeometry args={[top, bottom, length, 20, 1, true]} />
      </mesh>
      <mesh material={material} castShadow>
        <sphereGeometry args={[top, 20, 14]} />
      </mesh>
      <mesh material={material} position={[0, -length, 0]} castShadow>
        <sphereGeometry args={[bottom, 20, 14]} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- mão com dedos

const FINGERS = [
  // z (frente → trás na palma), comprimentos das falanges, raio
  { z: 0.026, len: [0.04, 0.03], r: 0.0092 }, // indicador
  { z: 0.009, len: [0.045, 0.032], r: 0.0095 }, // médio
  { z: -0.008, len: [0.042, 0.03], r: 0.009 }, // anelar
  { z: -0.024, len: [0.034, 0.025], r: 0.0082 }, // mínimo
]

type FingerRefs = { base: THREE.Group | null; tip: THREE.Group | null }[]

function Hand({ side, skin, fingerRefs }: { side: 1 | -1; skin: THREE.Material; fingerRefs: RefObject<FingerRefs> }) {
  // palma voltada para o corpo: lado -x do personagem é a direita (side = -1)
  return (
    <group>
      <RoundedBox args={[0.03, 0.085, 0.078]} radius={0.012} smoothness={3} position={[0, -0.045, 0]} material={skin} castShadow />
      {FINGERS.map((f, i) => (
        <group
          key={i}
          ref={(el) => {
            fingerRefs.current[i] = { ...fingerRefs.current[i], base: el }
          }}
          position={[0, -0.086, f.z]}
        >
          <mesh material={skin} position={[0, -f.len[0] / 2, 0]} castShadow>
            <capsuleGeometry args={[f.r, f.len[0] - f.r, 4, 10]} />
          </mesh>
          <group
            ref={(el) => {
              fingerRefs.current[i] = { ...fingerRefs.current[i], tip: el }
            }}
            position={[0, -f.len[0], 0]}
          >
            <mesh material={skin} position={[0, -f.len[1] / 2, 0]}>
              <capsuleGeometry args={[f.r * 0.92, f.len[1] - f.r, 4, 10]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* polegar */}
      <group position={[0.006 * -side, -0.035, 0.035]} rotation={[0.5, 0, 0.5 * -side]}>
        <mesh material={skin} position={[0, -0.025, 0]}>
          <capsuleGeometry args={[0.011, 0.04, 4, 10]} />
        </mesh>
      </group>
    </group>
  )
}

// ---------------------------------------------------------------- avatar

export function ProceduralAvatar() {
  const joints = useRef<Partial<Record<Joint, THREE.Group | null>>>({})
  const rFingers = useRef<FingerRefs>([])
  const lFingers = useRef<FingerRefs>([])
  const eyes = useRef<(THREE.Group | null)[]>([])
  const lids = useRef<(THREE.Mesh | null)[]>([])
  const chest = useRef<THREE.Mesh>(null)
  const grip = useRef<Grip>({ r: 0.35, rIndex: 0.3, l: 0.35, lIndex: 0.3 })
  const nextBlink = useRef(2)
  const tex = useTextures()
  const torsoGeo = useMemo(() => lathe(TORSO_PROFILE), [])
  const pelvisGeo = useMemo(() => lathe(PELVIS_PROFILE), [])

  const j = (name: Joint) => (el: THREE.Group | null) => {
    joints.current[name] = el
  }

  const mats = useMemo(
    () => ({
      skin: new THREE.MeshPhysicalMaterial({
        color: COLORS.skin,
        roughness: 0.55,
        bumpMap: tex.skin,
        bumpScale: 0.6,
        sheen: 0.5,
        sheenColor: new THREE.Color('#ff9f80'),
        sheenRoughness: 0.5,
        clearcoat: 0.08,
        clearcoatRoughness: 0.6,
      }),
      lips: new THREE.MeshPhysicalMaterial({ color: COLORS.lips, roughness: 0.4, clearcoat: 0.3 }),
      cheek: new THREE.MeshPhysicalMaterial({ color: COLORS.cheek, roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#ff9f80') }),
      teeth: new THREE.MeshPhysicalMaterial({ color: '#fbf7ee', roughness: 0.2, clearcoat: 0.6 }),
      highlight: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      hair: new THREE.MeshStandardMaterial({ map: tex.hair, bumpMap: tex.hairBump, bumpScale: 1.5, roughness: 0.85 }),
      beard: new THREE.MeshStandardMaterial({ map: tex.beard, bumpMap: tex.beardBump, bumpScale: 2, roughness: 0.95 }),
      brow: new THREE.MeshStandardMaterial({ color: COLORS.beard, roughness: 0.9 }),
      shirt: new THREE.MeshStandardMaterial({ map: tex.shirt, roughness: 0.82, side: THREE.DoubleSide }),
      jeans: new THREE.MeshStandardMaterial({ map: tex.denim, roughness: 0.9 }),
      belt: new THREE.MeshStandardMaterial({ color: COLORS.belt, roughness: 0.45 }),
      buckle: new THREE.MeshStandardMaterial({ color: '#c9c9d2', metalness: 0.9, roughness: 0.25 }),
      shoes: new THREE.MeshPhysicalMaterial({ color: COLORS.shoes, roughness: 0.35, clearcoat: 0.6 }),
      sole: new THREE.MeshStandardMaterial({ color: COLORS.sole, roughness: 0.7 }),
      sclera: new THREE.MeshPhysicalMaterial({ color: '#f3efe9', roughness: 0.15, clearcoat: 1 }),
      iris: new THREE.MeshStandardMaterial({ color: COLORS.iris, roughness: 0.3 }),
      pupil: new THREE.MeshBasicMaterial({ color: '#050302' }),
      button: new THREE.MeshStandardMaterial({ color: '#4d141d', roughness: 0.3 }),
    }),
    [tex],
  )

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const action = SECTIONS[store.section].action
    const { pose: target, grip: g } = poseFor(action, t)
    const k = 1 - Math.exp(-8 * Math.min(delta, 0.05))

    // a cabeça acompanha o ponteiro (exceto quando digitando, olhando o notebook)
    if (action !== 'type' && target.head) {
      target.head = [
        target.head[0] - store.pointer.y * 0.18,
        target.head[1] + store.pointer.x * 0.35,
        target.head[2],
      ]
    }

    for (const name of JOINTS) {
      const jg = joints.current[name]
      const r = target[name]
      if (!jg || !r) continue
      jg.rotation.x += (r[0] - jg.rotation.x) * k
      jg.rotation.y += (r[1] - jg.rotation.y) * k
      jg.rotation.z += (r[2] - jg.rotation.z) * k
    }

    // dedos
    const cur = grip.current
    cur.r += (g.r - cur.r) * k
    cur.rIndex += (g.rIndex - cur.rIndex) * k
    cur.l += (g.l - cur.l) * k
    cur.lIndex += (g.lIndex - cur.lIndex) * k
    const curl = (refs: FingerRefs, side: 1 | -1, all: number, index: number) => {
      refs.forEach((f, i) => {
        const c = i === 0 ? index : all
        // a palma fica voltada para o corpo, então os dedos fecham girando em z
        if (f.base) f.base.rotation.z = -side * c * 1.4
        if (f.tip) f.tip.rotation.z = -side * c * 1.5
      })
    }
    curl(rFingers.current, -1, cur.r, cur.rIndex)
    curl(lFingers.current, 1, cur.l, cur.lIndex)

    // olhos seguem o mouse (ou olham para baixo ao digitar)
    const lookY = action === 'type' ? 0 : store.pointer.x * 0.35
    const lookX = action === 'type' ? 0.35 : -store.pointer.y * 0.2
    eyes.current.forEach((e) => {
      if (!e) return
      e.rotation.y += (lookY - e.rotation.y) * k
      e.rotation.x += (lookX - e.rotation.x) * k
    })

    // piscar: pálpebra desce rápido a cada 2–5 s
    if (t > nextBlink.current + 0.16) nextBlink.current = t + 2 + Math.random() * 3
    const bp = (t - nextBlink.current) / 0.16
    const closed = bp > 0 && bp < 1 ? Math.sin(bp * Math.PI) : 0
    // pálpebra = meia-esfera sobre o olho: girada para trás (-0.95) fica aberta, para frente (1.45) fecha
    const rest = action === 'type' ? 0.3 : 0.08
    const c = Math.min(1, rest + closed)
    lids.current.forEach((l) => {
      if (l) l.rotation.x = -0.95 + c * 2.4
    })

    // respiração: o peito expande levemente
    if (chest.current) {
      const br = 1 + Math.sin(t * 1.6) * 0.012
      chest.current.scale.set(1.16 * br, 1, 0.72 * br)
    }

    // pulinho ao clicar
    const sinceClick = t - store.pokedAt
    const hop = sinceClick < 0.55 ? Math.sin((sinceClick / 0.55) * Math.PI) * 0.18 : 0
    const hips = joints.current.hips
    if (hips) hips.position.y = 0.95 + Math.sin(t * 1.6) * 0.004 + hop
  })

  return (
    <group name="procedural-avatar">
      <group ref={j('hips')} position={[0, 0.95, 0]}>
        {/* quadril + cinto */}
        <mesh geometry={pelvisGeo} material={mats.jeans} scale={[1.08, 1, 0.72]} castShadow />
        <mesh material={mats.belt} position={[0, 0.065, 0]} scale={[1.08, 1, 0.72]}>
          <cylinderGeometry args={[0.152, 0.152, 0.03, 28]} />
        </mesh>
        <mesh material={mats.buckle} position={[0, 0.065, 0.108]}>
          <boxGeometry args={[0.04, 0.026, 0.008]} />
        </mesh>

        {/* coluna / tronco */}
        <group ref={j('spine')} position={[0, 0.05, 0]}>
          <mesh ref={chest} geometry={torsoGeo} material={mats.shirt} position={[0, 0.0, 0]} scale={[1.16, 1, 0.72]} castShadow />
          {/* gola polo: faixa em volta do pescoço + duas pontas dobradas */}
          <mesh material={mats.shirt} position={[0, 0.512, -0.005]} rotation={[Math.PI / 2 - 0.15, 0, 0]} scale={[1.05, 0.95, 1]}>
            <torusGeometry args={[0.062, 0.014, 10, 32]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} material={mats.shirt} position={[0.042 * s, 0.497, 0.062]} rotation={[1.05, 0.15 * s, -0.55 * s]}>
              <boxGeometry args={[0.075, 0.058, 0.007]} />
            </mesh>
          ))}
          {/* abertura do colarinho (pele) */}
          <mesh material={mats.skin} position={[0, 0.488, 0.075]} rotation={[0.55, 0, 0]}>
            <circleGeometry args={[0.03, 3, -Math.PI / 2]} />
          </mesh>
          {/* carcela com dois botões */}
          {[0.452, 0.405].map((y) => (
            <mesh key={y} material={mats.button} position={[0, y, 0.124]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
              <cylinderGeometry args={[0.0065, 0.0065, 0.003, 12]} />
            </mesh>
          ))}

          {/* pescoço + cabeça */}
          <group ref={j('neck')} position={[0, 0.5, 0]}>
            <mesh material={mats.skin} position={[0, 0.045, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.058, 0.11, 20]} />
            </mesh>
            <group ref={j('head')} position={[0, 0.09, 0]}>
              {/* crânio + mandíbula */}
              <mesh material={mats.skin} position={[0, 0.1, -0.005]} scale={[0.92, 1, 1]} castShadow>
                <sphereGeometry args={[0.11, 40, 30]} />
              </mesh>
              <mesh material={mats.skin} position={[0, 0.035, 0.014]} scale={[0.98, 0.95, 1]}>
                <sphereGeometry args={[0.092, 36, 24]} />
              </mesh>
              {/* maçãs do rosto */}
              {[-1, 1].map((s) => (
                <mesh key={s} material={mats.cheek} position={[0.05 * s, 0.07, 0.07]} scale={[1, 0.8, 0.65]}>
                  <sphereGeometry args={[0.032, 16, 12]} />
                </mesh>
              ))}

              {/* cabelo castanho curto, com volume no topo e franja penteada para o lado */}
              <mesh material={mats.hair} position={[0, 0.1, -0.005]} scale={[0.95, 1.05, 1.04]}>
                <sphereGeometry args={[0.113, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.37]} />
              </mesh>
              <mesh material={mats.hair} position={[0, 0.1, -0.006]} scale={[0.95, 1.0, 1.03]}>
                <sphereGeometry args={[0.112, 32, 20, Math.PI * 1.05, Math.PI * 0.9, Math.PI * 0.3, Math.PI * 0.34]} />
              </mesh>
              <mesh material={mats.hair} position={[0.01, 0.183, 0.045]} rotation={[0.35, 0, -0.15]} scale={[1.2, 0.36, 0.8]}>
                <sphereGeometry args={[0.062, 28, 16]} />
              </mesh>

              {/* barba cheia na mandíbula + costeletas */}
              <mesh material={mats.beard} position={[0, 0.035, 0.014]} scale={[0.98, 0.95, 1]}>
                <sphereGeometry args={[0.0955, 40, 24, -Math.PI * 0.1, Math.PI * 1.2, Math.PI * 0.53, Math.PI * 0.47]} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} material={mats.beard} position={[0.096 * s, 0.075, 0.018]} scale={[0.3, 1, 0.7]}>
                  <capsuleGeometry args={[0.018, 0.05, 4, 10]} />
                </mesh>
              ))}
              {/* bigode */}
              <mesh material={mats.beard} position={[0, 0.057, 0.105]} rotation={[0, 0, Math.PI / 2]} scale={[0.7, 1, 0.45]}>
                <capsuleGeometry args={[0.009, 0.052, 4, 10]} />
              </mesh>
              {/* sorriso: dentes numa faixa curva + lábio inferior em arco */}
              <mesh material={mats.teeth} position={[0, 0.0415, 0.049]}>
                <cylinderGeometry args={[0.06, 0.06, 0.011, 24, 1, true, -0.38, 0.76]} />
              </mesh>
              <mesh material={mats.lips} position={[0, 0.047, 0.108]} rotation={[0, 0, Math.PI]} scale={[1, 0.42, 1]}>
                <torusGeometry args={[0.025, 0.0042, 8, 24, Math.PI]} />
              </mesh>
              <mesh material={mats.lips} position={[0, 0.0475, 0.108]} rotation={[0, 0, Math.PI / 2]} scale={[0.6, 1, 0.6]}>
                <capsuleGeometry args={[0.0035, 0.046, 4, 10]} />
              </mesh>

              {/* nariz: ponte + ponta + narinas */}
              <mesh material={mats.skin} position={[0, 0.09, 0.102]} rotation={[0.3, 0, 0]} scale={[0.75, 1, 1]}>
                <capsuleGeometry args={[0.009, 0.03, 4, 10]} />
              </mesh>
              <mesh material={mats.skin} position={[0, 0.072, 0.114]}>
                <sphereGeometry args={[0.016, 16, 12]} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} material={mats.skin} position={[0.012 * s, 0.067, 0.104]}>
                  <sphereGeometry args={[0.01, 10, 8]} />
                </mesh>
              ))}

              {/* olhos (globo + íris + pupila), pálpebras e sobrancelhas */}
              {[-1, 1].map((s, i) => (
                <group key={s} position={[0.037 * s, 0.106, 0.09]}>
                  <group
                    ref={(el) => {
                      eyes.current[i] = el
                    }}
                  >
                    <mesh material={mats.sclera}>
                      <sphereGeometry args={[0.0155, 20, 16]} />
                    </mesh>
                    <mesh material={mats.iris} position={[0, 0, 0.0148]}>
                      <circleGeometry args={[0.0088, 24]} />
                    </mesh>
                    <mesh material={mats.pupil} position={[0, 0, 0.0151]}>
                      <circleGeometry args={[0.004, 16]} />
                    </mesh>
                    <mesh material={mats.highlight} position={[0.0032, 0.0032, 0.0153]}>
                      <circleGeometry args={[0.0017, 10]} />
                    </mesh>
                  </group>
                  {/* pálpebra superior: casca que gira para baixo */}
                  <mesh
                    ref={(el) => {
                      lids.current[i] = el
                    }}
                    material={mats.skin}
                  >
                    <sphereGeometry args={[0.0165, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                  </mesh>
                  <mesh material={mats.brow} position={[0.002 * s, 0.027, 0.009]} rotation={[0.2, 0, Math.PI / 2 + 0.12 * s]} scale={[1, 1, 0.6]}>
                    <capsuleGeometry args={[0.0068, 0.034, 4, 8]} />
                  </mesh>
                </group>
              ))}

              {/* orelhas */}
              {[-1, 1].map((s) => (
                <group key={s} position={[0.102 * s, 0.09, -0.005]} rotation={[0, 0.35 * s, 0]}>
                  <mesh material={mats.skin} scale={[0.35, 1, 0.7]}>
                    <sphereGeometry args={[0.029, 16, 12]} />
                  </mesh>
                  <mesh material={mats.lips} position={[0.004 * s, 0, 0.002]} scale={[0.2, 0.7, 0.45]}>
                    <sphereGeometry args={[0.022, 12, 10]} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>

          {/* braços: direita do personagem fica em -x */}
          {(
            [
              ['rUpper', 'rFore', 'rHand', -1, rFingers],
              ['lUpper', 'lFore', 'lHand', 1, lFingers],
            ] as const
          ).map(([upper, fore, hand, s, fingers]) => (
            <group key={upper} ref={j(upper)} position={[0.2 * s, 0.43, 0]}>
              {/* deltoide + manga curta da polo */}
              <mesh material={mats.shirt} scale={[1.05, 1, 0.95]} castShadow>
                <sphereGeometry args={[0.062, 20, 16]} />
              </mesh>
              <Limb top={0.062} bottom={0.058} length={0.14} material={mats.shirt} />
              <mesh material={mats.shirt} position={[0, -0.15, 0]}>
                <cylinderGeometry args={[0.06, 0.061, 0.02, 20, 1, true]} />
              </mesh>
              <group position={[0, -0.12, 0]}>
                <Limb top={0.05} bottom={0.045} length={0.16} material={mats.skin} />
              </group>
              <group ref={j(fore)} position={[0, -0.28, 0]}>
                <Limb top={0.045} bottom={0.033} length={0.24} material={mats.skin} />
                <mesh material={mats.skin} position={[0, -0.255, 0]}>
                  <cylinderGeometry args={[0.028, 0.031, 0.03, 14]} />
                </mesh>
                <group ref={j(hand)} position={[0, -0.265, 0]}>
                  <Hand side={s} skin={mats.skin} fingerRefs={fingers} />
                </group>
              </group>
            </group>
          ))}
        </group>

        {/* pernas */}
        {(
          [
            ['rThigh', 'rShin', -1],
            ['lThigh', 'lShin', 1],
          ] as const
        ).map(([thigh, shin, s]) => (
          <group key={thigh} ref={j(thigh)} position={[0.085 * s, -0.04, 0]}>
            <Limb top={0.084} bottom={0.058} length={0.42} material={mats.jeans} />
            <group ref={j(shin)} position={[0, -0.42, 0]}>
              <Limb top={0.058} bottom={0.046} length={0.42} material={mats.jeans} />
              {/* barra da calça */}
              <mesh material={mats.jeans} position={[0, -0.41, 0]}>
                <cylinderGeometry args={[0.05, 0.054, 0.04, 18]} />
              </mesh>
              {/* sapato: cabedal arredondado + sola */}
              <group position={[0, -0.46, 0.04]}>
                <mesh material={mats.shoes} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.62]} position={[0, 0.012, 0]} castShadow>
                  <capsuleGeometry args={[0.048, 0.15, 6, 16]} />
                </mesh>
                <RoundedBox args={[0.1, 0.018, 0.26]} radius={0.008} position={[0, -0.018, 0]} material={mats.sole} />
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  )
}
