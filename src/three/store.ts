/**
 * Estado mutável compartilhado entre o DOM (GSAP/ScrollTrigger) e a cena 3D.
 * É lido a cada frame dentro de useFrame, então não precisa (nem deve) causar re-render.
 */
export type AvatarAction = 'wave' | 'type' | 'point' | 'present' | 'think'

export type Shot = {
  pos: [number, number, number]
  target: [number, number, number]
}

/** Um enquadramento + uma ação do avatar para cada <section> da página, na mesma ordem. */
export const SECTIONS: { id: string; label: string; shot: Shot; action: AvatarAction; facing: number }[] = [
  { id: 'inicio', label: 'Início', action: 'wave', facing: 0, shot: { pos: [-1.1, 1.5, 3.8], target: [-1.1, 1.2, 0] } },
  { id: 'sobre', label: 'Sobre', action: 'type', facing: Math.PI / 2, shot: { pos: [1.0, 1.85, 3.3], target: [1.3, 1.1, 0] } },
  { id: 'experiencia', label: 'Experiência', action: 'point', facing: 1.3, shot: { pos: [-0.35, 1.75, 4.4], target: [-0.6, 1.4, 0] } },
  { id: 'projetos', label: 'Projetos', action: 'present', facing: 0.25, shot: { pos: [1.6, 1.5, 3.7], target: [1.3, 1.2, 0] } },
  { id: 'publicacoes', label: 'Publicações', action: 'type', facing: Math.PI / 2, shot: { pos: [-0.5, 1.9, 3.7], target: [-0.9, 1.2, 0] } },
  { id: 'formacao', label: 'Formação', action: 'think', facing: -0.15, shot: { pos: [-1.3, 2.3, 4.5], target: [-1.1, 1.0, 0] } },
  { id: 'contato', label: 'Contato', action: 'wave', facing: 0, shot: { pos: [-1.0, 1.45, 3.4], target: [-1.0, 1.25, 0] } },
]

export const store = {
  section: 0,
  /** Câmera "desejada" — interpolada pelo GSAP conforme a rolagem. */
  cam: {
    px: SECTIONS[0].shot.pos[0],
    py: SECTIONS[0].shot.pos[1],
    pz: SECTIONS[0].shot.pos[2],
    tx: SECTIONS[0].shot.target[0],
    ty: SECTIONS[0].shot.target[1],
    tz: SECTIONS[0].shot.target[2],
  },
  /** Ponteiro normalizado em -1..1 (para o avatar seguir o mouse com a cabeça). */
  pointer: { x: 0, y: 0 },
  /** Momento (segundos do relógio da cena) do último clique no avatar. */
  pokedAt: -100,
}

export function shotToCam(s: Shot) {
  return { px: s.pos[0], py: s.pos[1], pz: s.pos[2], tx: s.target[0], ty: s.target[1], tz: s.target[2] }
}
