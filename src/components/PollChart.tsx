export function PollChart({ results }: { results: { label: string; votes: number }[] }) {
  const total = results.reduce((s, r) => s + r.votes, 0) || 1
  return (
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {results.map((r) => (
        <li key={r.label} style={{ marginBottom: '0.5rem' }}>
          <div>{r.label}: {r.votes} ({Math.round((r.votes / total) * 100)}%)</div>
          <div style={{ background: '#e5e7eb', height: 8, borderRadius: 4 }}>
            <div style={{ background: '#2563eb', height: 8, borderRadius: 4, width: `${(r.votes / total) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
