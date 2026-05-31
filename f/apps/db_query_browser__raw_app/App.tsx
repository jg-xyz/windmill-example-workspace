import React, { useState } from 'react'
import { backend } from './wmill'
import './index.css'

const App = () => {
  const [query, setQuery] = useState('SELECT version()')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function runQuery() {
    setLoading(true)
    setError(null)
    try {
      const res = await backend.run_query({ query, params: [] })
      setResult(res)
    } catch (e: any) {
      setError(e.message ?? String(e))
    }
    setLoading(false)
  }

  const rows: Record<string, unknown>[] = result?.rows ?? []
  const cols = rows.length > 0 ? Object.keys(rows[0]) : []

  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif', maxWidth: 1000 }}>
      <h2>DB Query Browser</h2>
      <textarea
        value={query}
        onChange={e => setQuery(e.target.value)}
        rows={5}
        style={{ width: '100%', fontFamily: 'monospace', fontSize: 13, padding: 8 }}
      />
      <div style={{ marginTop: 8 }}>
        <button onClick={runQuery} disabled={loading}>
          {loading ? 'Running...' : 'Run Query'}
        </button>
        {result && <span style={{ marginLeft: 16, color: '#555' }}>{result.row_count} row(s)</span>}
      </div>
      {error && <pre style={{ color: 'red', marginTop: 12 }}>{error}</pre>}
      {cols.length > 0 && (
        <table style={{ marginTop: 16, borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
          <thead>
            <tr>{cols.map(c => <th key={c} style={{ border: '1px solid #ccc', padding: '4px 8px', background: '#f5f5f5' }}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {cols.map(c => <td key={c} style={{ border: '1px solid #ccc', padding: '4px 8px' }}>{String(row[c] ?? '')}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default App
