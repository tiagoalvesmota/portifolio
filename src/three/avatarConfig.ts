import type { AvatarAction } from './store'

/**
 * Arquivos do avatar Mixamo, relativos a /public.
 * Se `models/avatar.fbx` não existir, o site usa o avatar procedural (feito em código).
 * Veja public/models/README.md para gerar o seu.
 */
export const AVATAR_MODEL = 'models/avatar.fbx'

/** Nome do clipe → arquivo FBX exportado do Mixamo ("Without Skin", "In Place"). */
export const AVATAR_ANIMATIONS: Record<string, string> = {
  Idle: 'models/animations/Idle.fbx',
  Waving: 'models/animations/Waving.fbx',
  Typing: 'models/animations/Typing.fbx',
  Pointing: 'models/animations/Pointing.fbx',
  Talking: 'models/animations/Talking.fbx',
  Thinking: 'models/animations/Thinking.fbx',
}

/** Qual clipe usar em cada ação; o primeiro que existir vence, "Idle" é o último recurso. */
export const ACTION_TO_CLIPS: Record<AvatarAction, string[]> = {
  wave: ['Waving', 'Idle'],
  type: ['Typing', 'Idle'],
  point: ['Pointing', 'Talking', 'Idle'],
  present: ['Talking', 'Idle'],
  think: ['Thinking', 'Idle'],
}

/** Mixamo exporta em centímetros. */
export const AVATAR_SCALE = 0.01

export const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`
