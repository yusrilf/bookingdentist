import { useEffect, useState } from 'react'
import '../App.css'
import { listServices, createService, updateService, deleteService } from '../utils/servicesApi.js'

export default function Services() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState({ name: '', description: '', durationMinutes: 30, active: true })
  const [editingId, setEditingId] = useState(null)
  const [editing, setEditing] = useState({ id: null, name: '', description: '', durationMinutes: 30, active: true })

  async function refresh() {
    setLoading(true)
    setError('')
    try {
      const data = await listServices()
      setItems(data)
    } catch (e) {
      setError(String(e?.message || e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        name: creating.name?.trim(),
        description: creating.description || null,
        durationMinutes: Number(creating.durationMinutes || 30),
        active: !!creating.active,
      }
      if (!payload.name) throw new Error('Nama layanan wajib diisi')
      await createService(payload)
      setCreating({ name: '', description: '', durationMinutes: 30, active: true })
      await refresh()
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  function startEdit(item) {
    setEditingId(item.id)
    setEditing({ id: item.id, name: item.name, description: item.description || '', durationMinutes: item.durationMinutes || 30, active: !!item.active })
  }

  function cancelEdit() {
    setEditingId(null)
    setEditing({ id: null, name: '', description: '', durationMinutes: 30, active: true })
  }

  async function saveEdit() {
    setError('')
    try {
      const payload = {
        name: editing.name?.trim(),
        description: editing.description || null,
        durationMinutes: Number(editing.durationMinutes || 30),
        active: !!editing.active,
      }
      if (!payload.name) throw new Error('Nama layanan wajib diisi')
      await updateService(editing.id, payload)
      cancelEdit()
      await refresh()
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  async function remove(id) {
    if (!confirm('Hapus layanan ini?')) return
    setError('')
    try {
      await deleteService(id)
      await refresh()
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  return (
    <div>
      <h2>Layanan</h2>
      {error && <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>{error}</div>}

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Tambah Layanan Baru</div>
        <form onSubmit={handleCreate} className="detail-grid">
          <div className="label">Nama Layanan</div>
          <input value={creating.name} onChange={(e) => setCreating({ ...creating, name: e.target.value })} placeholder="cth: Scaling" />

          <div className="label">Deskripsi</div>
          <textarea value={creating.description} onChange={(e) => setCreating({ ...creating, description: e.target.value })} placeholder="Deskripsi singkat" />

          <div className="label">Durasi (menit)</div>
          <input type="number" min={5} max={240} value={creating.durationMinutes} onChange={(e) => setCreating({ ...creating, durationMinutes: e.target.value })} />

          <div className="label">Aktif?</div>
          <select value={creating.active ? '1' : '0'} onChange={(e) => setCreating({ ...creating, active: e.target.value === '1' })}>
            <option value="1">Ya</option>
            <option value="0">Tidak</option>
          </select>

          <div></div>
          <div>
            <button className="btn btn-approve" type="submit">Tambah</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-title">Daftar Layanan</div>
        {loading ? (
          <div>Memuat...</div>
        ) : items.length === 0 ? (
          <div>Belum ada layanan</div>
        ) : (
          <table className="booking-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Nama</th>
                <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Deskripsi</th>
                <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Durasi (menit)</th>
                <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Aktif</th>
                <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>
                    {editingId === it.id ? (
                      <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                    ) : it.name}
                  </td>
                  <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>
                    {editingId === it.id ? (
                      <textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                    ) : (it.description || '-')}
                  </td>
                  <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>
                    {editingId === it.id ? (
                      <input type="number" min={5} max={240} value={editing.durationMinutes} onChange={(e) => setEditing({ ...editing, durationMinutes: e.target.value })} />
                    ) : it.durationMinutes}
                  </td>
                  <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>
                    {editingId === it.id ? (
                      <select value={editing.active ? '1' : '0'} onChange={(e) => setEditing({ ...editing, active: e.target.value === '1' })}>
                        <option value="1">Ya</option>
                        <option value="0">Tidak</option>
                      </select>
                    ) : (
                      <span className={`badge ${it.active ? 'badge-approved' : 'badge-rejected'}`}>{it.active ? 'Aktif' : 'Nonaktif'}</span>
                    )}
                  </td>
                  <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>
                    {editingId === it.id ? (
                      <div className="table-actions">
                        <button className="btn btn-approve" onClick={saveEdit}>Simpan</button>
                        <button className="btn btn-reject" onClick={cancelEdit}>Batal</button>
                      </div>
                    ) : (
                      <div className="table-actions">
                        <button className="btn btn-view" onClick={() => startEdit(it)}>Edit</button>
                        <button className="btn btn-delete" onClick={() => remove(it.id)}>Hapus</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}