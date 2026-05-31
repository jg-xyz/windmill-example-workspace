import React, { useState } from 'react'
import { backend } from './wmill'
import './index.css'

type DbResult = { name: string; host: string; status: string; version?: string; error?: string }
type HealthResult = { total: number; healthy: number; unhealthy: number; all_healthy: boolean; results: DbResult[] }

const statusColor = (s: string) => s === 'ok' || s === 'reachable' ? '#22c55e' : '#ef4444'

const App = () => {
  const [data, setData] = useState<HealthResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const res = await backend.db_health({})
      setData(res)
    } catch (e: any) {
      setError(e.message ?? String(e))
    }
    setLoading(false)
  }

  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif', maxWidth: 800 }}>
      <h2>Database Health Dashboard</h2>
      <button onClick={refresh} disabled={loading}>{loading ? 'Checking...' : 'Run Health Check'}</button>
      {error && <pre style={{ color: 'red', marginTop: 12 }}>{error}</pre>}
      {data && (
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 12, fontSize: 15 }}>
            <strong>{data.healthy}</strong>/{data.total} healthy &nbsp;
            <span style={{ color: data.all_healthy ? '#22c55e' : '#ef4444', fontWeight: 'bold' }}>
              {data.all_healthy ? '✓ All OK' : '✗ Issues detected'}
            </span>
          </div>
          <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
            <thead>
              <tr>
                {['Name', 'Host', 'Status', 'Version/Error'].map(h => (
                  <th key={h} style={{ border: '1px solid #ccc', padding: '4px 8px', background: '#f5f5f5' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.results.map((r, i) => (
                <tr key={i}>
                  <td style={{ border: '1px solid #ccc', padding: '4px 8px' }}>{r.name}</td>
                  <td style={{ border: '1px solid #ccc', padding: '4px 8px' }}>{r.host}</td>
                  <td style={{ border: '1px solid #ccc', padding: '4px 8px', color: statusColor(r.status), fontWeight: 'bold' }}>{r.status}</td>
                  <td style={{ border: '1px solid #ccc', padding: '4px 8px', fontSize: 12, color: r.error ? '#ef4444' : '#555' }}>
                    {r.error ?? r.version ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default App
