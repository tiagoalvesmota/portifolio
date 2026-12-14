import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js'
import { ACTION_TO_CLIPS, AVATAR_MODEL, AVATAR_SCALE, assetUrl } from './avatarConfig'
import { SECTIONS, store } from './store'

/** Mantém o avatar no lugar: zera o deslocamento horizontal do quadril (root motion), preserva a altura. */
function inPlace(clip: THREE.AnimationClip) {
  for (const track of clip.tracks) {
    if (!/Hips\.position$/.test(track.name)) continue
    const v = track.values
    const x0 = v[0]
    const z0 = v[2]
    for (let i = 0; i < v.length; i += 3) {
      v[i] = x0
      v[i + 2] = z0
    }
  }
  return clip
}

export function MixamoAvatar({ clips }: { clips: Record<string, string> }) {
  const names = Object.keys(clips)
  const urls = [assetUrl(AVATAR_MODEL), ...names.map((n) => assetUrl(clips[n]))]
  const [model, ...animFiles] = useLoader(FBXLoader, urls)

  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model])

  const actions = useMemo(() => {
    const map: Record<string, THREE.AnimationAction> = {}
    names.forEach((name, i) => {
      const src = animFiles[i]?.animations[0]
      if (!src) return
      const clip = inPlace(src.clone())
      clip.name = name
      map[name] = mixer.clipAction(clip)
    })
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mixer, model])

  const head = useMemo(() => {
    let found: THREE.Object3D | undefined
    model.traverse((o) => {
      if (!found && (o as THREE.Bone).isBone && /Head$/.test(o.name)) found = o
    })
    return found
  }, [model])

  useEffect(() => {
    model.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        m.castShadow = true
        m.receiveShadow = true
        m.frustumCulled = false
      }
    })
    return () => {
      mixer.stopAllAction()
    }
  }, [model, mixer])

  const current = useRef<string | null>(null)

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const wantsWave = t - store.pokedAt < 2.4 && actions.Waving
    const candidates = wantsWave ? ['Waving'] : ACTION_TO_CLIPS[SECTIONS[store.section].action]
    const next = candidates.find((n) => actions[n]) ?? Object.keys(actions)[0]

    if (next && next !== current.current) {
      const prev = current.current ? actions[current.current] : undefined
      const action = actions[next]
      action.reset().setEffectiveWeight(1).fadeIn(0.45).play()
      prev?.fadeOut(0.45)
      current.current = next
    }

    mixer.update(Math.min(delta, 0.1))

    // a cabeça acompanha o ponteiro, aplicada por cima da animação
    if (head && SECTIONS[store.section].action !== 'type') {
      head.rotation.y += store.pointer.x * 0.35
      head.rotation.x += -store.pointer.y * 0.15
    }
  })

  return <primitive object={model} scale={AVATAR_SCALE} />
}
