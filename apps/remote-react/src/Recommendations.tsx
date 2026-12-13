import { useEffect, useState } from 'react'

const catalog: Record<string, string[]> = {
  ana: ['Seed drill', 'Irrigation kit'],
  bruno: ['Harvester', 'Grain silo'],
}

export function Recommendations({ userId = 'guest' }: { userId?: string }) {
  const [user, setUser] = useState(userId)

  useEffect(() => {
    const onUserChanged = (event: Event) => {
      setUser((event as CustomEvent<{ userId: string }>).detail.userId)
    }
    window.addEventListener('user:changed', onUserChanged)
    return () => window.removeEventListener('user:changed', onUserChanged)
  }, [])

  return (
    <section style={{ padding: '1rem', border: '2px solid #61dafb', borderRadius: 8 }}>
      <h3 data-testid="recommendations-title">Recommended for {user}</h3>
      <ul>
        {(catalog[user] ?? ['Tractor']).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <small>served by remote-react</small>
    </section>
  )
}
