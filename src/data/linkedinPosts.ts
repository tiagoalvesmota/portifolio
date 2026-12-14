/**
 * Publicações do LinkedIn exibidas na seção "Publicações".
 *
 * O LinkedIn não oferece uma API pública para listar as publicações de um perfil,
 * então a lista é mantida aqui. Para adicionar uma publicação:
 *
 *   1. Abra a publicação no LinkedIn → menu "···" → "Incorporar esta publicação" (Embed this post).
 *   2. Copie o código <iframe ...> inteiro (ou só o endereço que está em src="...")
 *      e cole como um novo item abaixo, no topo da lista (mais recentes primeiro).
 *
 * Também funciona colar o link normal da publicação
 * (ex.: https://www.linkedin.com/posts/tiagoalvesmota_..-activity-7212345678901234567-AbCd),
 * mas o código de "Incorporar" é o formato mais confiável.
 *
 * `height` é opcional: use a altura que veio no iframe do LinkedIn para o post não ficar cortado.
 */
export type LinkedinPost = { url: string; height?: number }

export const linkedinPosts: LinkedinPost[] = [
  // { url: '<iframe src="https://www.linkedin.com/embed/feed/update/urn:li:share:7212345678901234567" height="593" ...></iframe>' },
  // { url: 'https://www.linkedin.com/posts/tiagoalvesmota_exemplo-activity-7212345678901234567-AbCd' },
]

export const LINKEDIN_ACTIVITY_URL = 'https://www.linkedin.com/in/tiagoalvesmota/recent-activity/all/'

/** Converte o que foi colado (iframe, URL de embed ou link do post) no endereço de embed. */
export function toEmbed(post: LinkedinPost): { src: string; height: number } | null {
  const raw = post.url.trim()
  const heightAttr = raw.match(/height="(\d+)"/)
  const height = post.height ?? (heightAttr ? Number(heightAttr[1]) : 560)

  const urn = raw.match(/urn:li:(share|ugcPost|activity):(\d+)/)
  if (urn) return { src: `https://www.linkedin.com/embed/feed/update/urn:li:${urn[1]}:${urn[2]}`, height }

  const activity = raw.match(/activity[-:](\d{15,})/)
  if (activity) return { src: `https://www.linkedin.com/embed/feed/update/urn:li:activity:${activity[1]}`, height }

  return null
}
