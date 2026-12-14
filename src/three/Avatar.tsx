import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { AVATAR_ANIMATIONS, AVATAR_MODEL, assetUrl } from './avatarConfig'
import { MixamoAvatar } from './MixamoAvatar'
import { ProceduralAvatar } from './ProceduralAvatar'
import { SECTIONS, store } from './store'

/** Um arquivo existe de verdade? (o servidor do Vite devolve index.html para caminhos ausentes) */
async function exists(path: string) {
  try {
    const res = await fetch(assetUrl(path), { method: 'HEAD' })
    const type = res.headers.get('content-type') ?? ''
    return res.ok && !type.includes('text/html')
  } catch {
    return false
  }
}

type Availability = 'checking' | 'none' | { clips: Record<string, string> }

function useMixamoAvailability() {
  const [state, setState] = useState<Availability>('checking')
  useEffect(() => {
    let alive = true
    ;(async () => {
      if (!(await exists(AVATAR_MODEL))) return alive && setState('none')
      const checks = await Promise.all(
        Object.entries(AVATAR_ANIMATIONS).map(async ([name, path]) => [name, path, await exists(path)] as const),
      )
      const clips = Object.fromEntries(checks.filter((c) => c[2]).map(([n, p]) => [n, p]))
      if (alive) setState(Object.keys(clips).length ? { clips } : 'none')
    })()
    return () => {
      alive = false
    }
  }, [])
  return state
}

class Fallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('[avatar] Falha ao carregar o avatar Mixamo, usando o avatar procedural.', err)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** Posiciona/gira o avatar conforme a seção e trata o clique. Escolhe Mixamo ou procedural. */
export function Avatar() {
  const root = useRef<THREE.Group>(null)
  const availability = useMixamoAvailability()
  const clock = useThree((s) => s.clock)

  useFrame((_, delta) => {
    const g = root.current
    if (!g) return
    const target = SECTIONS[store.section].facing
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, target, 4, delta)
  })

  const procedural = <ProceduralAvatar />

  return (
    <group
      ref={root}
      onClick={(e) => {
        e.stopPropagation()
        store.pokedAt = clock.elapsedTime
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {typeof availability === 'object' ? (
        <Fallback fallback={procedural}>
          <Suspense fallback={procedural}>
            <MixamoAvatar clips={availability.clips} />
          </Suspense>
        </Fallback>
      ) : (
        procedural
      )}
    </group>
  )
}
