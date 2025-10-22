import { useEffect, useState } from 'react'
import '../App.css'
import { listDoctors, createDoctor, updateDoctor, deleteDoctor, getDoctorServices, setDoctorServices, getDoctorWorkHours, setDoctorWorkHours } from '../utils/doctorApi.js'
import { listServices } from '../utils/servicesApi.js'

const DOW_LABELS = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']

export default function Doctors() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState({ name: '', specialization: '', description: '', active: true })
  const [editingId, setEditingId] = useState(null)
  const [editing, setEditing] = useState({ id: null, name: '', specialization: '', description: '', active: true })

  const [selectedDoctorId, setSelectedDoctorId] = useState(null)
  const [allServices, setAllServices] = useState([])
  const [mappedServiceIds, setMappedServiceIds] = useState([])
  const [workHours, setWorkHours] = useState([]) // [{ day_of_week, start_time, end_time }]

  async function refresh() {
    setLoading(true)
    setError('')
    try {
      const [docs, svcs] = await Promise.all([listDoctors(), listServices()])
      setItems(docs)
      setAllServices(svcs)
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
        specialization: creating.specialization?.trim() || null,
        description: creating.description || null,
        active: !!creating.active,
      }
      if (!payload.name) throw new Error('Nama dokter wajib diisi')
      await createDoctor(payload)
      setCreating({ name: '', specialization: '', description: '', active: true })
      await refresh()
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  function startEdit(item) {
    setEditingId(item.id)
    setEditing({ id: item.id, name: item.name, specialization: item.specialization || '', description: item.description || '', active: !!item.active })
  }

  function cancelEdit() {
    setEditingId(null)
    setEditing({ id: null, name: '', specialization: '', description: '', active: true })
  }

  async function saveEdit() {
    setError('')
    try {
      const payload = {
        name: editing.name?.trim(),
        specialization: editing.specialization?.trim() || null,
        description: editing.description || null,
        active: !!editing.active,
      }
      if (!payload.name) throw new Error('Nama dokter wajib diisi')
      await updateDoctor(editing.id, payload)
      cancelEdit()
      await refresh()
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  async function remove(id) {
    if (!confirm('Hapus dokter ini? Semua mapping jadwal & layanan akan ikut terhapus.')) return
    setError('')
    try {
      await deleteDoctor(id)
      if (selectedDoctorId === id) {
        setSelectedDoctorId(null)
        setMappedServiceIds([])
        setWorkHours([])
      }
      await refresh()
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  async function manageDoctor(item) {
    setSelectedDoctorId(item.id)
    setError('')
    try {
      const [svcMap, wh] = await Promise.all([getDoctorServices(item.id), getDoctorWorkHours(item.id)])
      setMappedServiceIds(svcMap.map(s => s.id))
      setWorkHours(wh)
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  function toggleService(sid) {
    const exists = mappedServiceIds.includes(sid)
    setMappedServiceIds(exists ? mappedServiceIds.filter(x => x !== sid) : [...mappedServiceIds, sid])
  }

  async function saveServices() {
    if (!selectedDoctorId) return
    setError('')
    try {
      await setDoctorServices(selectedDoctorId, mappedServiceIds)
      await manageDoctor({ id: selectedDoctorId })
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  function getWHForDay(dow) {
    return workHours.find(w => Number(w.day_of_week) === Number(dow)) || { day_of_week: dow, start_time: '', end_time: '' }
  }

  function setWHForDay(dow, start, end) {
    const rest = workHours.filter(w => Number(w.day_of_week) !== Number(dow))
    setWorkHours([...rest, { day_of_week: Number(dow), start_time: start, end_time: end }])
  }

  async function saveWorkHours() {
    if (!selectedDoctorId) return
    setError('')
    try {
      const entries = workHours
        .filter(w => w && w.start_time && w.end_time)
        .map(w => ({ day_of_week: Number(w.day_of_week), start_time: w.start_time, end_time: w.end_time }))
      await setDoctorWorkHours(selectedDoctorId, entries)
      await manageDoctor({ id: selectedDoctorId })
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  return (
    <div>
      <h2>Dokter</h2>
      {error && <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>{error}</div>}

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Tambah Dokter Baru</div>
        <form onSubmit={handleCreate} className="detail-grid">
          <div className="label">Nama Dokter</div>
          <input value={creating.name} onChange={(e) => setCreating({ ...creating, name: e.target.value })} placeholder="cth: Drg. Andi" />

          <div className="label">Spesialisasi</div>
          <input value={creating.specialization} onChange={(e) => setCreating({ ...creating, specialization: e.target.value })} placeholder="cth: Konservasi Gigi" />

          <div className="label">Deskripsi</div>
          <textarea value={creating.description} onChange={(e) => setCreating({ ...creating, description: e.target.value })} placeholder="Profil singkat" />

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
        <div className="card-title">Daftar Dokter</div>
        {loading ? (
          <div>Memuat...</div>
        ) : items.length === 0 ? (
          <div>Belum ada dokter</div>
        ) : (
          <table className="booking-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Nama</th>
                <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Spesialisasi</th>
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
                      <input value={editing.specialization} onChange={(e) => setEditing({ ...editing, specialization: e.target.value })} />
                    ) : (it.specialization || '-')}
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
                        <button className="btn btn-view" onClick={() => manageDoctor(it)}>Kelola</button>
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

      {selectedDoctorId && (
        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: '1fr 1fr', marginTop: 16 }}>
          <div className="card">
            <div className="card-title">Layanan Dokter</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8 }}>
              {allServices.map(s => (
                <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={mappedServiceIds.includes(s.id)} onChange={() => toggleService(s.id)} />
                  <span>{s.name}</span>
                </label>
              ))}
            </div>
            <div style={{ marginTop: 12 }}>
              <button className="btn btn-approve" onClick={saveServices}>Simpan Layanan</button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Jadwal Kerja Mingguan</div>
            <div className="detail-grid">
              {Array.from({ length: 7 }).map((_, idx) => {
                const wh = getWHForDay(idx)
                return (
                  <>
                    <div className="label">{DOW_LABELS[idx]}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input type="time" value={wh.start_time || ''} onChange={(e) => setWHForDay(idx, e.target.value, wh.end_time || '')} />
                      <input type="time" value={wh.end_time || ''} onChange={(e) => setWHForDay(idx, wh.start_time || '', e.target.value)} />
                    </div>
                  </>
                )
              })}
              <div></div>
              <div>
                <button className="btn btn-approve" onClick={saveWorkHours}>Simpan Jadwal</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}