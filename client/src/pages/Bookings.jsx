import { useState, useEffect, useMemo } from 'react'
import { getSampleBookings, updateBooking, addBooking, deleteBooking, SERVICES } from '../utils/sampleData.js'
import RefreshButton from '../components/RefreshButton.jsx'
import '../App.css'

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [selected, setSelected] = useState(null)
  const [creating, setCreating] = useState(false)
  const [createForm, setCreateForm] = useState({
    patient: '',
    gender: 'Laki-laki',
    nik: '',
    relation: '',
    familyHead: '',
    address: '',
    birthPlace: '',
    dob: '',
    maritalStatus: 'Belum Menikah',
    job: '',
    education: '',
    phone: '',
    service: SERVICES[0],
    bookingDateTime: ''
  })

  useEffect(() => {
    (async () => {
      try {
        const data = await getSampleBookings()
        setBookings(data)
      } catch (e) {
        console.error('Gagal load bookings', e)
      }
    })()
  }, [])

  // Auto-refresh data setiap 30 detik untuk mendeteksi booking baru
  useEffect(() => {
    const refreshData = async () => {
      try {
        const data = await getSampleBookings()
        setBookings(data)
        console.log('Bookings page - Data refreshed automatically:', data.length, 'bookings')
      } catch (e) {
        console.error('Gagal auto-refresh bookings di halaman Bookings', e)
      }
    }

    const interval = setInterval(refreshData, 30000) // 30 detik
    return () => clearInterval(interval)
  }, [])

  function two(n) {
    return String(n).padStart(2, '0')
  }

  function formatTimeHHmm(date) {
    const d = new Date(date)
    return `${two(d.getHours())}.${two(d.getMinutes())}`
  }

  function formatDateID(date) {
    return new Date(date).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
  }

  function formatDateTimeID(date) {
    return `${formatDateID(date)} ${formatTimeHHmm(date)}`
  }

  function formatAgeYmd(dob) {
    if (!dob) return null
    const birth = new Date(dob)
    const now = new Date()
    let years = now.getFullYear() - birth.getFullYear()
    let months = now.getMonth() - birth.getMonth()
    let days = now.getDate() - birth.getDate()
    if (days < 0) {
      months -= 1
      const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate()
      days += prevMonthDays
    }
    if (months < 0) {
      years -= 1
      months += 12
    }
    return `${years} Tahun ${months} Bulan ${days} Hari`
  }

  function getAgeString(b) {
    const s = formatAgeYmd(b.dob)
    if (s) return s
    return `${b.age} Tahun 0 Bulan 0 Hari`
  }

  function openDetail(b) {
    setSelected(b)
  }

  function closeDetail() {
    setSelected(null)
  }

  const sorted = useMemo(
    () => bookings.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [bookings]
  )

  const pendingSorted = useMemo(
    () => bookings.filter(b => b.status === 'pending').slice().sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    [bookings]
  )

  const allPendingBookings = useMemo(
    () => pendingSorted,
    [pendingSorted]
  )

  const handleApprove = async (id) => {
    try {
      const updated = await updateBooking(id, { status: 'approved' })
      setBookings(updated)
      
      // Auto-refresh untuk memastikan data terbaru
      setTimeout(async () => {
        try {
          const refreshed = await getSampleBookings()
          setBookings(refreshed)
        } catch (e) {
          console.error('Gagal refresh bookings setelah approve', e)
        }
      }, 500)
      
      console.log('Booking approved successfully, data refreshed')
    } catch (e) {
      console.error('Gagal approve booking', e)
      alert('Gagal approve booking: ' + e.message)
    }
  }

  const handleReject = async (id) => {
    try {
      const updated = await updateBooking(id, { status: 'rejected' })
      setBookings(updated)
      
      // Auto-refresh untuk memastikan data terbaru
      setTimeout(async () => {
        try {
          const refreshed = await getSampleBookings()
          setBookings(refreshed)
        } catch (e) {
          console.error('Gagal refresh bookings setelah reject', e)
        }
      }, 500)
      
      console.log('Booking rejected successfully, data refreshed')
    } catch (e) {
      console.error('Gagal reject booking', e)
      alert('Gagal reject booking: ' + e.message)
    }
  }

  async function handleCreateSubmit(e) {
    e.preventDefault()
    const payload = {
      ...createForm,
      dob: createForm.dob ? new Date(createForm.dob) : undefined,
      bookingDateTime: createForm.bookingDateTime ? new Date(createForm.bookingDateTime) : undefined
    }
    const updated = await addBooking(payload)
    setBookings(updated)
    setCreating(false)
    setCreateForm({
      patient: '', gender: 'Laki-laki', nik: '', relation: '', familyHead: '', address: '', birthPlace: '', dob: '', maritalStatus: 'Belum Menikah', job: '', education: '', phone: '', service: SERVICES[0], bookingDateTime: ''
    })
  }

  async function handleDelete(id) {
    if (!confirm('Hapus booking ini?')) return
    const updated = await deleteBooking(id)
    setBookings(updated)
    if (selected && selected.id === id) setSelected(null)
  }

  // Fungsi untuk manual refresh data
  const refreshData = async () => {
    const data = await getSampleBookings()
    setBookings(data)
  }

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Booking Order</h2>
        <RefreshButton onRefresh={refreshData} />
      </div>

      <div className="approval">
        <h3>Approval Lainnya</h3>
        {allPendingBookings.length === 0 ? (
          <p>Tidak ada booking menunggu persetujuan.</p>
        ) : (
          <ul className="approval-list scroll-list-10">
            {allPendingBookings.map(p => (
              <li key={p.id} className="approval-item">
                <div>
                  <strong>{p.patient}</strong> — {formatDateTimeID(p.bookingDateTime)}
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Dipesan: {formatDateTimeID(p.createdAt)}</div>
                </div>
                <div className="approval-actions">
                  <button className="btn btn-approve" onClick={() => handleApprove(p.id)}>Approve</button>
                  <button className="btn btn-reject" onClick={() => handleReject(p.id)}>Reject</button>
                  <button className="btn btn-view" onClick={() => openDetail(p)}>View</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ color: 'var(--muted)' }}>Total: {sorted.length} booking</span>
          <button onClick={() => setCreating(true)}>Tambah Booking</button>
        </div>
        <table className="booking-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Nama</th>
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Umur</th>
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Kelamin</th>
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Tanggal & Waktu Booking</th>
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Layanan</th>
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Waktu Pemesanan</th>
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Status</th>
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(b => (
              <tr key={b.id}>
                <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>{b.patient}</td>
                <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>{getAgeString(b)}</td>
                <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>{b.gender}</td>
                <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>{formatDateTimeID(b.bookingDateTime)}</td>
                <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>{b.service}</td>
                <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>{formatDateTimeID(b.createdAt)}</td>
                <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>
                  <span className={`badge ${b.status === 'approved' ? 'badge-approved' : b.status === 'rejected' ? 'badge-rejected' : 'badge-pending'}`}>{b.status}</span>
                </td>
                <td style={{ padding: '8px', borderBottom: '1px dashed var(--border)' }}>
                  <div className="table-actions">
                    <button className="btn btn-view" onClick={() => openDetail(b)}>View</button>
                    <button className="btn btn-delete" onClick={() => handleDelete(b.id)}>Hapus</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={closeDetail}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Detail Pasien</h3>
            <div className="detail-grid">
              <div className="label">Nama lengkap pasien</div>
              <div><input value={selected.patient || ''} onChange={(e) => setSelected({ ...selected, patient: e.target.value })} /></div>

              <div className="label">No. NIK Pasien</div>
              <div><input value={selected.nik || ''} onChange={(e) => setSelected({ ...selected, nik: e.target.value })} /></div>

              <div className="label">Hub.Keluarga</div>
              <div><input value={selected.relation || ''} onChange={(e) => setSelected({ ...selected, relation: e.target.value })} /></div>

              <div className="label">Nama Kepala Keluarga</div>
              <div><input value={selected.familyHead || ''} onChange={(e) => setSelected({ ...selected, familyHead: e.target.value })} /></div>

              <div className="label">Alamat lengkap</div>
              <div><textarea value={selected.address || ''} onChange={(e) => setSelected({ ...selected, address: e.target.value })} /></div>

              <div className="label">Tempat dan TGL lahir</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input placeholder="Tempat lahir" value={selected.birthPlace || ''} onChange={(e) => setSelected({ ...selected, birthPlace: e.target.value })} />
                <input type="date" value={selected.dob ? new Date(selected.dob).toISOString().slice(0,10) : ''} onChange={(e) => setSelected({ ...selected, dob: new Date(e.target.value) })} />
              </div>

              <div className="label">Status</div>
              <div>
                <select value={selected.maritalStatus || 'Belum Menikah'} onChange={(e) => setSelected({ ...selected, maritalStatus: e.target.value })}>
                  <option>Belum Menikah</option>
                  <option>Menikah</option>
                </select>
              </div>

              <div className="label">Pekerjaan</div>
              <div><input value={selected.job || ''} onChange={(e) => setSelected({ ...selected, job: e.target.value })} /></div>

              <div className="label">Pendidikan Terakhir</div>
              <div>
                <select value={selected.education || ''} onChange={(e) => setSelected({ ...selected, education: e.target.value })}>
                  <option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option>
                  <option value="D3">D3</option>
                  <option value="S1">S1</option>
                </select>
              </div>

              <div className="label">No HP</div>
              <div><input value={selected.phone || ''} onChange={(e) => setSelected({ ...selected, phone: e.target.value })} /></div>

              <div className="label">Layanan apa yang dipesan</div>
              <div>
                <select value={selected.service || SERVICES[0]} onChange={(e) => setSelected({ ...selected, service: e.target.value })}>
                  {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="label">Tanggal berapa pesannya</div>
              <div>{formatDateTimeID(selected.createdAt)}</div>

              <div className="label">Booking jadwal untuk kapan?</div>
              <div><input type="datetime-local" value={new Date(selected.bookingDateTime).toISOString().slice(0,16)} onChange={(e) => setSelected({ ...selected, bookingDateTime: new Date(e.target.value) })} /></div>

              <div className="label">Status Booking</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  className={`btn ${selected.status === 'pending' ? 'btn-view' : ''}`}
                  onClick={async () => {
                    try {
                      const updated = await updateBooking(selected.id, { status: 'pending' })
                      setBookings(updated)
                      setSelected({ ...selected, status: 'pending' })
                      
                      // Auto-refresh untuk memastikan data terbaru
                      setTimeout(async () => {
                        try {
                          const refreshed = await getSampleBookings()
                          setBookings(refreshed)
                        } catch (e) {
                          console.error('Gagal refresh bookings setelah update status', e)
                        }
                      }, 500)
                    } catch (e) {
                      console.error('Gagal update status ke pending', e)
                      alert('Gagal update status: ' + e.message)
                    }
                  }}
                >Pending</button>
                <button
                  className={`btn btn-approve ${selected.status === 'approved' ? 'active' : ''}`}
                  onClick={async () => {
                    try {
                      const updated = await updateBooking(selected.id, { status: 'approved' })
                      setBookings(updated)
                      setSelected({ ...selected, status: 'approved' })
                      
                      // Auto-refresh untuk memastikan data terbaru
                      setTimeout(async () => {
                        try {
                          const refreshed = await getSampleBookings()
                          setBookings(refreshed)
                        } catch (e) {
                          console.error('Gagal refresh bookings setelah approve', e)
                        }
                      }, 500)
                      
                      console.log('Booking approved successfully from modal, data refreshed')
                    } catch (e) {
                      console.error('Gagal approve booking dari modal', e)
                      alert('Gagal approve booking: ' + e.message)
                    }
                  }}
                >Approve</button>
                <button
                  className={`btn btn-reject ${selected.status === 'rejected' ? 'active' : ''}`}
                  onClick={async () => {
                    try {
                      const updated = await updateBooking(selected.id, { status: 'rejected' })
                      setBookings(updated)
                      setSelected({ ...selected, status: 'rejected' })
                      
                      // Auto-refresh untuk memastikan data terbaru
                      setTimeout(async () => {
                        try {
                          const refreshed = await getSampleBookings()
                          setBookings(refreshed)
                        } catch (e) {
                          console.error('Gagal refresh bookings setelah reject', e)
                        }
                      }, 500)
                      
                      console.log('Booking rejected successfully from modal, data refreshed')
                    } catch (e) {
                      console.error('Gagal reject booking dari modal', e)
                      alert('Gagal reject booking: ' + e.message)
                    }
                  }}
                >Reject</button>
              </div>
            </div>
            <div className="modal-actions">
              <button onClick={async () => {
                const updated = await updateBooking(selected.id, selected)
                setBookings(updated)
                closeDetail()
              }}>Simpan</button>
              <button className="danger" onClick={() => handleDelete(selected.id)}>Hapus</button>
              <button onClick={closeDetail}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      {creating && (
        <div className="modal-overlay" onClick={() => setCreating(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Tambah Booking</h3>
            <form onSubmit={handleCreateSubmit} className="detail-grid">
              <div className="label">Nama lengkap pasien</div>
              <input value={createForm.patient} onChange={(e) => setCreateForm({ ...createForm, patient: e.target.value })} required />

              <div className="label">Kelamin</div>
              <select value={createForm.gender} onChange={(e) => setCreateForm({ ...createForm, gender: e.target.value })}>
                <option>Laki-laki</option>
                <option>Perempuan</option>
              </select>

              <div className="label">No. NIK Pasien</div>
              <input value={createForm.nik} onChange={(e) => setCreateForm({ ...createForm, nik: e.target.value })} />

              <div className="label">Hub.Keluarga</div>
              <input value={createForm.relation} onChange={(e) => setCreateForm({ ...createForm, relation: e.target.value })} />

              <div className="label">Nama Kepala Keluarga</div>
              <input value={createForm.familyHead} onChange={(e) => setCreateForm({ ...createForm, familyHead: e.target.value })} />

              <div className="label">Alamat lengkap</div>
              <textarea value={createForm.address} onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })} />

              <div className="label">Tempat lahir</div>
              <input value={createForm.birthPlace} onChange={(e) => setCreateForm({ ...createForm, birthPlace: e.target.value })} />

              <div className="label">Tanggal lahir</div>
              <input type="date" value={createForm.dob} onChange={(e) => setCreateForm({ ...createForm, dob: e.target.value })} />

              <div className="label">Status</div>
              <select value={createForm.maritalStatus} onChange={(e) => setCreateForm({ ...createForm, maritalStatus: e.target.value })}>
                <option>Belum Menikah</option>
                <option>Menikah</option>
              </select>

              <div className="label">Pekerjaan</div>
              <input value={createForm.job} onChange={(e) => setCreateForm({ ...createForm, job: e.target.value })} />

              <div className="label">Pendidikan Terakhir</div>
              <select value={createForm.education} onChange={(e) => setCreateForm({ ...createForm, education: e.target.value })}>
                <option value="SD">SD</option>
                <option value="SMP">SMP</option>
                <option value="SMA">SMA</option>
                <option value="D3">D3</option>
                <option value="S1">S1</option>
              </select>

              <div className="label">No HP</div>
              <input value={createForm.phone} onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })} />

              <div className="label">Layanan</div>
              <select value={createForm.service} onChange={(e) => setCreateForm({ ...createForm, service: e.target.value })}>
                {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>

              <div className="label">Booking untuk tanggal/jam</div>
              <input type="datetime-local" value={createForm.bookingDateTime} onChange={(e) => setCreateForm({ ...createForm, bookingDateTime: e.target.value })} />

              <div className="modal-actions" style={{ gridColumn: '1 / -1' }}>
                <button type="submit">Simpan</button>
                <button type="button" onClick={() => setCreating(false)}>Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}