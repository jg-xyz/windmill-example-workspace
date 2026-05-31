import React, { useState } from 'react'
import { backend } from './wmill'
import './index.css'

const App = () => {
  const [workingDir, setWorkingDir] = useState('/tmp/terraform')
  const [varFile, setVarFile] = useState('')
  const [dryRun, setDryRun] = useState(true)
  const [provisionResult, setProvisionResult] = useState<any>(null)
  const [reportResult, setReportResult] = useState<any>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function runProvision() {
    setLoading('provision')
    setError(null)
    try {
      const res = await backend.provision({ working_dir: workingDir, var_file: varFile, dry_run: dryRun })
      setProvisionResult(res)
    } catch (e: any) {
      setError(e.message ?? String(e))
    }
    setLoading(null)
  }

  async function runReport() {
    setLoading('report')
    setError(null)
    try {
      const res = await backend.system_report({})
      setReportResult(res)
    } catch (e: any) {
      setError(e.message ?? String(e))
    }
    setLoading(null)
  }

  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif', maxWidth: 900 }}>
      <h2>Infra Control Panel</h2>

      <section style={{ marginBottom: 32 }}>
        <h3>Terraform Provisioning</h3>
        <div style={{ display: 'grid', gap: 8, maxWidth: 500 }}>
          <label>Working Dir
            <input value={workingDir} onChange={e => setWorkingDir(e.target.value)}
              style={{ display: 'block', width: '100%', padding: 6, marginTop: 4 }} />
          </label>
          <label>Var File (optional)
            <input value={varFile} onChange={e => setVarFile(e.target.value)}
              style={{ display: 'block', width: '100%', padding: 6, marginTop: 4 }} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={dryRun} onChange={e => setDryRun(e.target.checked)} />
            Dry run (plan only, skip apply)
          </label>
        </div>
        <button onClick={runProvision} disabled={!!loading} style={{ marginTop: 12 }}>
          {loading === 'provision' ? 'Running...' : dryRun ? 'Plan' : 'Apply'}
        </button>
        {provisionResult && (
          <pre style={{ marginTop: 12, background: '#f5f5f5', padding: 12, fontSize: 12, overflow: 'auto' }}>
            {JSON.stringify(provisionResult, null, 2)}
          </pre>
        )}
      </section>

      <section>
        <h3>System Report</h3>
        <button onClick={runReport} disabled={!!loading}>
          {loading === 'report' ? 'Running...' : 'Generate Report'}
        </button>
        {reportResult && (
          <pre style={{ marginTop: 12, background: '#f5f5f5', padding: 12, fontSize: 12, overflow: 'auto' }}>
            {JSON.stringify(reportResult.summary ?? reportResult, null, 2)}
          </pre>
        )}
      </section>

      {error && <pre style={{ color: 'red', marginTop: 16 }}>{error}</pre>}
    </div>
  )
}

export default App
