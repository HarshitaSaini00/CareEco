import React, { useEffect, useMemo, useState } from 'react'

const api = {
  getConfig: () => fetch('/api/sync/config').then(r => r.json()),
  setConfig: (cfg) => fetch('/api/sync/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cfg) }).then(r => r.json()),
  run: () => fetch('/api/sync/run', { method: 'POST' }).then(r => r.json()),
  getLocal: () => fetch('/api/sync/local').then(r => r.json()),
  getCloud: () => fetch('/api/sync/cloud').then(r => r.json()),
  upsertLocal: (payload) => fetch('/api/sync/local', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(r => r.json()),
  upsertCloud: (payload) => fetch('/api/sync/cloud', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(r => r.json()),
}

export default function App() {
  const [config, setConfig] = useState(null)
  const [local, setLocal] = useState([])
  const [cloud, setCloud] = useState([])
  const [form, setForm] = useState({ externalId: '', data: '', target: 'local' })

  const pretty = useMemo(() => (obj) => JSON.stringify(obj, null, 2), [])

  const load = async () => {
    const [cfg, l, c] = await Promise.all([api.getConfig(), api.getLocal(), api.getCloud()])
    setConfig(cfg)
    setLocal(l)
    setCloud(c)
  }

  useEffect(() => { load() }, [])

  const saveConfig = async () => {
    const updated = await api.setConfig(config)
    setConfig(updated)
  }

  const runOnce = async () => {
    await api.run()
    await load()
  }

  const upsert = async () => {
    const payload = {
      externalId: form.externalId,
      data: form.data ? JSON.parse(form.data) : {},
    }
    if (form.target === 'local') await api.upsertLocal(payload)
    else await api.upsertCloud(payload)
    await load()
  }

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Ubuntu', margin: 24 }}>
      <h2>Data Sync Dashboard</h2>
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ border: '1px solid #ddd', padding: 16, borderRadius: 8 }}>
          <h3>Config</h3>
          {config && (
            <div style={{ display: 'grid', gap: 8 }}>
              <label>
                Direction
                <select value={config.direction} onChange={e => setConfig({ ...config, direction: e.target.value })}>
                  <option value="both">both</option>
                  <option value="local_to_cloud">local_to_cloud</option>
                  <option value="cloud_to_local">cloud_to_local</option>
                </select>
              </label>
              <label>
                Conflict policy
                <select value={config.conflictPolicy} onChange={e => setConfig({ ...config, conflictPolicy: e.target.value })}>
                  <option value="last_write_wins">last_write_wins</option>
                  <option value="cloud_wins">cloud_wins</option>
                  <option value="local_wins">local_wins</option>
                </select>
              </label>
              <label>
                Interval (ms)
                <input type="number" value={config.schedule?.intervalMs ?? 0} onChange={e => setConfig({ ...config, schedule: { ...config.schedule, intervalMs: Number(e.target.value), cron: null } })} />
              </label>
              <label>
                Cron (optional)
                <input type="text" placeholder="*/30 * * * * *" value={config.schedule?.cron ?? ''} onChange={e => setConfig({ ...config, schedule: { ...config.schedule, cron: e.target.value || null } })} />
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={saveConfig}>Save Config</button>
                <button onClick={runOnce}>Run Sync Now</button>
              </div>
            </div>
          )}
        </div>
        <div style={{ border: '1px solid #ddd', padding: 16, borderRadius: 8 }}>
          <h3>Simulate Changes</h3>
          <div style={{ display: 'grid', gap: 8 }}>
            <label>
              Target
              <select value={form.target} onChange={e => setForm({ ...form, target: e.target.value })}>
                <option value="local">local</option>
                <option value="cloud">cloud</option>
              </select>
            </label>
            <label>
              externalId
              <input value={form.externalId} onChange={e => setForm({ ...form, externalId: e.target.value })} />
            </label>
            <label>
              data (JSON)
              <textarea rows={5} value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} placeholder='{"name":"Alice"}' />
            </label>
            <button onClick={upsert}>Upsert</button>
          </div>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <div style={{ border: '1px solid #ddd', padding: 16, borderRadius: 8 }}>
          <h3>Local</h3>
          <pre>{pretty(local)}</pre>
        </div>
        <div style={{ border: '1px solid #ddd', padding: 16, borderRadius: 8 }}>
          <h3>Cloud</h3>
          <pre>{pretty(cloud)}</pre>
        </div>
      </section>
    </div>
  )
}


