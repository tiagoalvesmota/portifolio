import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'

export function Loader() {
  const { active, progress } = useProgress()
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (active) return
    const t = setTimeout(() => setHidden(true), 700)
    return () => clearTimeout(t)
  }, [active])

  if (hidden) return null
  return (
    <div className={`loader ${active ? '' : 'done'}`}>
      <div className="loader-logo">TM</div>
      <div className="loader-bar">
        <div style={{ transform: `scaleX(${active ? progress / 100 : 1})` }} />
      </div>
    </div>
  )
}
