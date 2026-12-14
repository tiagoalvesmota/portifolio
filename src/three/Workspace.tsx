import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { store } from './store'

const ACCENT = '#3d44f0'
const CYAN = '#5ee7ff'

/** Desenha um "dashboard" num canvas 2D: título + linhas + barras. Sem fontes externas. */
function makePanelTexture(title: string, lines: string[], color: string) {
  const w = 512
  const h = 300
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, 'rgba(20,26,80,0.92)')
  grad.addColorStop(1, 'rgba(8,12,40,0.92)')
  g.fillStyle = grad
  g.beginPath()
  g.roundRect(4, 4, w - 8, h - 8, 22)
  g.fill()
  g.strokeStyle = color
  g.lineWidth = 4
  g.stroke()
  g.fillStyle = color
  g.font = '700 38px "Segoe UI", Arial, sans-serif'
  g.fillText(title, 30, 62)
  g.font = '24px Consolas, "Courier New", monospace'
  g.fillStyle = 'rgba(225,232,255,0.9)'
  lines.forEach((l, i) => g.fillText(l, 30, 112 + i * 36))
  // mini gráfico de barras
  for (let i = 0; i < 7; i++) {
    const bh = 30 + ((i * 37) % 70)
    g.fillStyle = i % 2 ? color : 'rgba(255,255,255,0.35)'
    g.fillRect(w - 200 + i * 24, h - 30 - bh, 14, bh)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function makeCodeTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 320
  const g = c.getContext('2d')!
  g.fillStyle = '#0b1030'
  g.fillRect(0, 0, 512, 320)
  const palette = ['#5ee7ff', '#9aa3ff', '#ffd479', '#7dffb2', '#ffffff']
  g.font = '20px Consolas, monospace'
  const code = [
    'SELECT nr_atendimento, cd_pessoa',
    '  FROM atendimento_paciente',
    ' WHERE dt_entrada >= SYSDATE - 1;',
    '',
    '-- job: monitorar integrações',
    'tasy-agent status --all',
    'cups: impressora zebra OK',
    'WSI/TIE ......... online',
    'appserver ....... 200 OK',
  ]
  code.forEach((line, i) => {
    g.fillStyle = palette[i % palette.length]
    g.fillText(line, 20, 36 + i * 31)
  })
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function HoloPanel({
  position,
  rotation,
  title,
  lines,
  color,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  title: string
  lines: string[]
  color: string
}) {
  const tex = useMemo(() => makePanelTexture(title, lines, color), [title, lines, color])
  const ref = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    // as telas "acendem" quando o avatar está apontando para elas (seção Experiência)
    const m = ref.current
    if (!m) return
    const target = store.section === 2 ? 0.95 : 0.28
    m.opacity += (target - m.opacity) * 0.06
    m.opacity += Math.sin(clock.elapsedTime * 3 + position[2] * 5) * 0.004
  })
  return (
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.35}>
      <mesh position={position} rotation={rotation}>
        <planeGeometry args={[0.72, 0.42]} />
        <meshBasicMaterial ref={ref} map={tex} transparent opacity={0.6} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </Float>
  )
}

function Desk() {
  const codeTex = useMemo(makeCodeTexture, [])
  return (
    <group position={[0.66, 0, 0]}>
      {/* tampo e pés da mesa em pé */}
      <RoundedBox args={[0.6, 0.045, 1.3]} radius={0.015} position={[0, 1.06, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#e9ebf5" roughness={0.4} />
      </RoundedBox>
      {[-0.55, 0.55].map((z) => (
        <group key={z} position={[0.05, 0, z]}>
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[0.06, 1.04, 0.06]} />
            <meshStandardMaterial color="#20243a" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.015, 0]}>
            <boxGeometry args={[0.5, 0.03, 0.07]} />
            <meshStandardMaterial color="#20243a" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* notebook: teclado perto do avatar (-x), tela articulada inclinada para trás */}
      <group position={[-0.14, 1.085, 0]}>
        <RoundedBox args={[0.26, 0.016, 0.36]} radius={0.006} castShadow>
          <meshStandardMaterial color="#b8bccb" metalness={0.7} roughness={0.3} />
        </RoundedBox>
        <mesh position={[-0.02, 0.009, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
          <planeGeometry args={[0.3, 0.14]} />
          <meshStandardMaterial color="#2a2e40" roughness={0.8} />
        </mesh>
        <group position={[0.13, 0.008, 0]} rotation={[0, 0, -0.28]}>
          <RoundedBox args={[0.012, 0.24, 0.36]} radius={0.004} position={[0, 0.12, 0]} castShadow>
            <meshStandardMaterial color="#b8bccb" metalness={0.7} roughness={0.3} />
          </RoundedBox>
          <mesh position={[-0.0075, 0.12, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.33, 0.21]} />
            <meshBasicMaterial map={codeTex} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* caneca */}
      <mesh position={[0.05, 1.13, 0.45]} castShadow>
        <cylinderGeometry args={[0.04, 0.036, 0.1, 20]} />
        <meshStandardMaterial color={ACCENT} roughness={0.3} />
      </mesh>
      {/* plantinha */}
      <group position={[0.15, 1.08, -0.48]}>
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.045, 0.1, 16]} />
          <meshStandardMaterial color="#f4f4f8" roughness={0.6} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, 0.15, 0]} rotation={[0.35 * Math.cos(i * 1.3), i * 1.25, 0.35 * Math.sin(i * 1.3)]}>
            <coneGeometry args={[0.025, 0.2, 6]} />
            <meshStandardMaterial color="#38b26b" roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Platform() {
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ring.current) ring.current.rotation.z = clock.elapsedTime * 0.15
  })
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.3, 64]} />
        <meshStandardMaterial color="#101533" roughness={0.85} />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[2.25, 2.32, 96, 1, 0, Math.PI * 1.6]} />
        <meshBasicMaterial color={CYAN} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[1.5, 1.52, 96]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.7} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Formas flutuando num arco atrás do avatar (nunca entre a câmera e o texto). */
function Orbiters() {
  const group = useRef<THREE.Group>(null)
  const items = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = Math.PI * (0.05 + (i / 13) * 0.9) // semicírculo atrás
        const r = 3.2 + (i % 3) * 0.8
        return {
          pos: [Math.cos(a) * r * 1.2, 0.5 + ((i * 53) % 28) / 10, -Math.sin(a) * r * 0.8 - 0.6] as [number, number, number],
          s: 0.07 + ((i * 17) % 5) * 0.03,
          kind: i % 3,
          color: i % 2 ? ACCENT : CYAN,
        }
      }),
    [],
  )
  useFrame((_, delta) => {
    group.current?.children.forEach((c, i) => {
      c.rotation.y += delta * (0.3 + (i % 3) * 0.2 + store.section * 0.05)
    })
  })
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <Float key={i} position={it.pos} speed={1 + (i % 4) * 0.4} floatIntensity={0.6}>
          <mesh scale={it.s}>
            {it.kind === 0 ? <icosahedronGeometry args={[1, 0]} /> : it.kind === 1 ? <torusGeometry args={[1, 0.35, 12, 24]} /> : <boxGeometry args={[1.3, 1.3, 1.3]} />}
            <meshStandardMaterial color={it.color} emissive={it.color} emissiveIntensity={0.6} roughness={0.3} metalness={0.4} />
          </mesh>
        </Float>
      ))}
    </group>
  )
}

const PANELS: { title: string; lines: string[]; color: string; position: [number, number, number] }[] = [
  { title: 'TASY HTML5', lines: ['Faturamento · NF-e', 'Laboratório Pardini', 'Painéis · PACS'], color: CYAN, position: [1.25, 1.95, -0.65] },
  { title: 'INFRA', lines: ['AppServer · CUPS', 'Integrações WSI/TIE', 'Tasy Agent'], color: '#9aa3ff', position: [1.45, 2.2, 0.05] },
  { title: 'SUPORTE', lines: ['GLPI · AD · Backup', 'Spdata · PEP', 'Treinamentos'], color: '#7dffb2', position: [1.3, 1.85, 0.75] },
]

export function Workspace() {
  return (
    <group>
      <Platform />
      <Desk />
      {PANELS.map((p) => (
        <HoloPanel key={p.title} {...p} rotation={[0, -0.55, 0]} />
      ))}
      <Orbiters />
    </group>
  )
}
