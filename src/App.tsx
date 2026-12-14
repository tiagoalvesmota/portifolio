import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Scene } from './three/Scene'
import { SECTIONS, shotToCam, store } from './three/store'
import { Loader } from './components/Loader'
import { Hero, About, ExperienceSection, Projects, Posts, Education, Contact } from './components/Sections'

gsap.registerPlugin(ScrollTrigger, useGSAP)
// textos e câmera devem acompanhar o tempo real mesmo em máquinas lentas (sem "câmera lenta" quando o FPS cai)
gsap.ticker.lagSmoothing(0)

export default function App() {
  const main = useRef<HTMLElement>(null)
  const progressBar = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  // ponteiro normalizado para o avatar olhar
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      store.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      store.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const sections = gsap.utils.toArray<HTMLElement>('.section')

      sections.forEach((el, i) => {
        // seção ativa → ação do avatar
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onToggle: (self) => {
            if (self.isActive) {
              store.section = i
              setActive(i)
            }
          },
        })

        // câmera: interpola do enquadramento anterior para o desta seção enquanto ela entra
        if (i > 0) {
          gsap.fromTo(store.cam, shotToCam(SECTIONS[i - 1].shot), {
            ...shotToCam(SECTIONS[i].shot),
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: 1.2 },
          })
        }

        // conteúdo surgindo
        if (!reduce && i > 0) {
          gsap.from(el.querySelectorAll('.reveal'), {
            y: 70,
            opacity: 0,
            rotateX: -12,
            transformOrigin: '50% 100%',
            stagger: 0.08,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 72%', toggleActions: 'play none none reverse' },
          })
        }
      })

      // entrada do herói
      if (!reduce) {
        gsap
          .timeline({ delay: 0.3 })
          .from('.hero .char', { yPercent: 110, opacity: 0, stagger: 0.035, duration: 0.8, ease: 'power4.out' })
          .from('.hero .reveal', { y: 30, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' }, '-=0.4')
      }

      // barra de progresso
      gsap.to(progressBar.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: main.current, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      })

      // efeito "cartão 3D": inclina conforme o mouse
      const cards = gsap.utils.toArray<HTMLElement>('.tilt')
      const cleanups = cards.map((card) => {
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect()
          const x = (e.clientX - r.left) / r.width - 0.5
          const y = (e.clientY - r.top) / r.height - 0.5
          gsap.to(card, { rotateY: x * 8, rotateX: -y * 8, duration: 0.4, ease: 'power2.out' })
        }
        const leave = () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power3.out' })
        card.addEventListener('pointermove', move)
        card.addEventListener('pointerleave', leave)
        return () => {
          card.removeEventListener('pointermove', move)
          card.removeEventListener('pointerleave', leave)
        }
      })
      return () => cleanups.forEach((c) => c())
    },
    { scope: main },
  )

  return (
    <>
      <div className="stage" aria-hidden="true">
        <Scene />
      </div>
      <Loader />

      <header className="topbar">
        <a href="#inicio" className="brand">
          <span>TM</span> Tiago Alves Mota
        </a>
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} className={i === active ? 'active' : ''}>
              {s.label}
            </a>
          ))}
        </nav>
        <div className="progress">
          <div ref={progressBar} />
        </div>
      </header>

      <main ref={main}>
        <Hero />
        <About />
        <ExperienceSection />
        <Projects />
        <Posts />
        <Education />
        <Contact />
      </main>
    </>
  )
}
