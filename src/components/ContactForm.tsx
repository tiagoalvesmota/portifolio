import { useState, type FormEvent } from 'react'
import { profile } from '../data/profile'

/**
 * Formulário de contato sem back-end: envia via FormSubmit (https://formsubmit.co),
 * que repassa a mensagem para o e-mail em profile.contact.email.
 *
 * Na PRIMEIRA mensagem enviada, o FormSubmit manda um e-mail de ativação para esse endereço:
 * é preciso clicar em "Activate Form" uma única vez. Depois disso as mensagens chegam normalmente.
 */
type Status = { kind: 'idle' | 'sending' | 'sent' | 'error'; message?: string }

const SUBJECTS = ['Oportunidade de trabalho', 'Projeto / consultoria', 'Implantação de sistemas', 'Outro assunto']

export function ContactForm() {
  const { email, formEndpoint } = profile.contact
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>

    // honeypot: robôs preenchem o campo escondido
    if (data._honey) return

    setStatus({ kind: 'sending' })
    try {
      const res = await fetch(formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          nome: data.nome,
          email: data.email,
          telefone: data.telefone || '—',
          assunto: data.assunto,
          mensagem: data.mensagem,
          _subject: `[Portfólio] ${data.assunto} — ${data.nome}`,
          _template: 'table',
          _replyto: data.email,
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string }
      if (res.ok && String(json.success) === 'true') {
        setStatus({ kind: 'sent' })
        form.reset()
      } else {
        setStatus({ kind: 'error', message: json.message })
      }
    } catch {
      setStatus({ kind: 'error' })
    }
  }

  if (status.kind === 'sent') {
    return (
      <div className="card glass form-done reveal" role="status">
        <h3>Mensagem enviada! ✅</h3>
        <p>Obrigado pelo contato. Respondo assim que possível.</p>
        <button type="button" className="btn" onClick={() => setStatus({ kind: 'idle' })}>
          Enviar outra mensagem
        </button>
      </div>
    )
  }

  const sending = status.kind === 'sending'

  return (
    <form className="card glass contact-form reveal" onSubmit={onSubmit} noValidate={false}>
      <h3>Envie uma mensagem</h3>

      <div className="row">
        <label>
          <span>Nome</span>
          <input name="nome" required autoComplete="name" maxLength={100} placeholder="Seu nome" />
        </label>
        <label>
          <span>E-mail</span>
          <input name="email" type="email" required autoComplete="email" maxLength={120} placeholder="voce@empresa.com" />
        </label>
      </div>

      <div className="row">
        <label>
          <span>
            Telefone <em>(opcional)</em>
          </span>
          <input name="telefone" type="tel" autoComplete="tel" maxLength={30} placeholder="(00) 00000-0000" />
        </label>
        <label>
          <span>Assunto</span>
          <select name="assunto" defaultValue={SUBJECTS[0]}>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      <label>
        <span>Mensagem</span>
        <textarea name="mensagem" required minLength={10} maxLength={3000} rows={5} placeholder="Como posso ajudar?" />
      </label>

      {/* campo-armadilha para spam: invisível para pessoas */}
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="honey" aria-hidden="true" />

      {status.kind === 'error' && (
        <p className="form-error" role="alert">
          Não foi possível enviar agora{status.message ? ` (${status.message})` : ''}. Tente de novo ou escreva direto para{' '}
          <a href={`mailto:${email}`}>{email}</a>.
        </p>
      )}

      <button className="btn primary" type="submit" disabled={sending}>
        {sending ? 'Enviando…' : 'Enviar mensagem'}
      </button>
    </form>
  )
}
