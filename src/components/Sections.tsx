import { useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { certifications, education, experiences, profile, projects } from '../data/profile'
import { ContactForm } from './ContactForm'
import portrait from '../assets/tiago.jpg'
import { LINKEDIN_ACTIVITY_URL, linkedinPosts, toEmbed } from '../data/linkedinPosts'

function SplitText({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((word, w) => (
        <span className="word" key={w}>
          {[...word].map((ch, i) => (
            <span className="char" key={i}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </>
  )
}

function Eyebrow({ n, children }: { n: string; children: string }) {
  return (
    <p className="eyebrow reveal">
      <span>{n}</span> {children}
    </p>
  )
}

export function Hero() {
  return (
    <section id="inicio" className="section hero left">
      <div className="col">
        <div className="hello reveal">
          <img className="portrait" src={portrait} alt={`Retrato ilustrado de ${profile.name}`} width={64} height={64} />
          <p className="eyebrow">
            <span>Olá!</span> Eu sou
          </p>
        </div>
        <h1>
          <SplitText text={profile.name} />
        </h1>
        <p className="role reveal">
          {profile.role}
          <br />
          <em>{profile.roleSub}</em>
        </p>
        <div className="stats reveal">
          {profile.highlights.map((h) => (
            <div key={h.label}>
              <strong>{h.value}</strong>
              <span>{h.label}</span>
            </div>
          ))}
        </div>
        <div className="actions reveal">
          <a className="btn primary" href="#experiencia">
            Ver trajetória
          </a>
          <a className="btn" href="#contato">
            Falar comigo
          </a>
        </div>
        <p className="hint reveal">Role a página · clique em mim 👋</p>
      </div>
    </section>
  )
}

export function About() {
  return (
    <section id="sobre" className="section right">
      <div className="col">
        <Eyebrow n="01">Sobre</Eyebrow>
        <h2 className="reveal">Tecnologia que funciona para quem cuida de pessoas.</h2>
        <p className="lead reveal">{profile.summary}</p>
        <div className="card glass reveal tilt">
          <h3>Principais competências</h3>
          <ul className="checks">
            {profile.competencies.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div className="chips reveal">
          {profile.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ExperienceSection() {
  return (
    <section id="experiencia" className="section left tall">
      <div className="col">
        <Eyebrow n="02">Experiência</Eyebrow>
        <h2 className="reveal">Da sala de aula ao go-live hospitalar.</h2>
        <ol className="timeline">
          {experiences.map((e) => (
            <li key={e.company} className="card glass reveal tilt">
              <div className="when">{e.period}</div>
              <h3>{e.company}</h3>
              <p className="muted">{e.role}</p>
              {e.intro && <p>{e.intro}</p>}
              {e.groups?.map((g) => (
                <div key={g.title} className="group">
                  <h4>{g.title}</h4>
                  <div className="chips small">
                    {g.items.map((it) => (
                      <span key={it}>{it}</span>
                    ))}
                  </div>
                </div>
              ))}
              {e.bullets && (
                <ul className="bullets">
                  {e.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Projects() {
  return (
    <section id="projetos" className="section right">
      <div className="col">
        <Eyebrow n="03">Projetos</Eyebrow>
        <h2 className="reveal">Algumas participações.</h2>
        <div className="grid">
          {projects.map((p) => (
            <article key={p.title} className="card glass reveal tilt">
              <span className="tag">{p.tag}</span>
              <h3>{p.title}</h3>
              <p className="muted">{p.place}</p>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const PAGE = 4

export function Posts() {
  const embeds = linkedinPosts.map(toEmbed).filter((e): e is NonNullable<typeof e> => e !== null)
  const [shown, setShown] = useState(PAGE)

  // a página ficou mais alta: recalcula os gatilhos de rolagem (câmera e animações)
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [shown])

  return (
    <section id="publicacoes" className={`section left ${embeds.length > 1 ? 'tall' : ''}`}>
      <div className="col">
        <Eyebrow n="04">Publicações</Eyebrow>
        <h2 className="reveal">O que ando compartilhando no LinkedIn.</h2>

        {embeds.length === 0 ? (
          <div className="card glass reveal">
            <h3>Acompanhe no LinkedIn</h3>
            <p>Artigos, bastidores de implantação e aprendizados sobre sistemas hospitalares e gestão de projetos de TI.</p>
          </div>
        ) : (
          <div className="posts">
            {embeds.slice(0, shown).map((e) => (
              <div key={e.src} className="post card glass reveal">
                <iframe
                  src={e.src}
                  height={e.height}
                  title="Publicação no LinkedIn"
                  loading="lazy"
                  allowFullScreen
                />
              </div>
            ))}
          </div>
        )}

        <div className="actions reveal">
          {shown < embeds.length && (
            <button className="btn primary" type="button" onClick={() => setShown((n) => n + PAGE)}>
              Mostrar mais ({embeds.length - shown})
            </button>
          )}
          <a className="btn" href={LINKEDIN_ACTIVITY_URL} target="_blank" rel="noreferrer">
            Ver todas no LinkedIn ↗
          </a>
        </div>
      </div>
    </section>
  )
}

export function Education() {
  return (
    <section id="formacao" className="section left">
      <div className="col">
        <Eyebrow n="05">Formação</Eyebrow>
        <h2 className="reveal">Aprendizado contínuo.</h2>
        <div className="edu">
          {education.map((e) => (
            <div key={e.title} className="card glass reveal tilt">
              <h3>{e.title}</h3>
              <p className="muted">{e.place}</p>
            </div>
          ))}
        </div>
        <div className="card glass reveal">
          <h3>Certificações e cursos</h3>
          <ul className="checks two">
            {certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const c = profile.contact
  return (
    <section id="contato" className="section left tall">
      <div className="col">
        <Eyebrow n="06">Contato</Eyebrow>
        <h2 className="reveal">Vamos conversar?</h2>
        <p className="lead reveal">
          Implantação, sustentação de sistemas hospitalares ou gestão de projetos de TI — fico à disposição para
          esclarecimentos.
        </p>
        <div className="contact reveal">
          <a className="btn primary" href={`mailto:${c.email}`}>
            {c.email}
          </a>
          <a className="btn" href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noreferrer">
            WhatsApp {c.whatsappLabel}
          </a>
          <a className="btn" href={c.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="btn" href={c.instagram} target="_blank" rel="noreferrer">
            Instagram
          </a>
        </div>
        <p className="muted reveal">{c.location}</p>
        <ContactForm />
        <footer className="reveal">
          © {new Date().getFullYear()} {profile.name} · feito com React, Three.js e GSAP
        </footer>
      </div>
    </section>
  )
}
