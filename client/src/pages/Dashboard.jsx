import { useMemo, useState, useEffect, useRef } from 'react'
import '../App.css'
import { getSampleBookings, updateBooking, deleteBooking, SERVICES } from '../utils/sampleData.js'
import RefreshButton from '../components/RefreshButton.jsx'

function startOfDay(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function startOfMonth(date) {
  const d = new Date(date)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

function addMonths(date, count) {
  const d = new Date(date)
  d.setMonth(d.getMonth() + count, 1)
  return startOfMonth(d)
}

function addYears(date, count) {
  const d = new Date(date)
  d.setFullYear(d.getFullYear() + count, 1)
  return startOfMonth(d)
}

function formatMonthYear(date) {
  return new Date(date).toLocaleString('id-ID', { month: 'long', year: 'numeric' })
}

function isSameDay(a, b) {
  const da = startOfDay(a)
  const db = startOfDay(b)
  return da.getTime() === db.getTime()
}

function isSameMonth(a, b) {
  const da = new Date(a)
  const db = new Date(b)
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth()
}

// Data generator dipindah ke utils/sampleData.js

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

export default function Dashboard() {
  const [bookings, setBookings] = useState([])
  const [selected, setSelected] = useState(null)
  const [now, setNow] = useState(new Date())
  const today = new Date()
  const [selectedDate, setSelectedDate] = useState(startOfDay(today))
  const [dayModalOpen, setDayModalOpen] = useState(false)
  const [serverToday, setServerToday] = useState(null)
  const [viewDate, setViewDate] = useState(startOfMonth(today))
  const swipeRef = useRef(null)
  const swipedAtRef = useRef(0)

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
        console.log('Data refreshed automatically:', data.length, 'bookings')
      } catch (e) {
        console.error('Gagal auto-refresh bookings', e)
      }
    }

    const interval = setInterval(refreshData, 30000) // 30 detik
    return () => clearInterval(interval)
  }, [])

  // Update waktu sekarang tiap menit agar daftar upcoming selalu akurat
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(t)
  }, [])

  // Ambil tanggal "hari ini" dari server via calendar/availability (days=0)
  useEffect(() => {
    const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE || 'http://localhost:3001'
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/calendar/availability?days=0`)
        if (res.ok) {
          const data = await res.json()
          const dateStr = Array.isArray(data) && data[0]?.date
          if (dateStr) {
            const d = new Date(`${dateStr}T00:00:00`)
            setServerToday(startOfDay(d))
          }
        }
      } catch (e) {
        console.error('Gagal ambil tanggal server', e)
      }
    })()
  }, [])

  // Sinkronkan viewDate ke bulan "hari ini" dari server jika tersedia
  useEffect(() => {
    if (serverToday) setViewDate(startOfMonth(serverToday))
  }, [serverToday])

  // Gesture swipe untuk navigasi bulan (kiri/kanan)
  const commitSwipe = (endX, endY) => {
    if (!swipeRef.current) return
    const { startX, startY } = swipeRef.current
    const dx = endX - startX
    const dy = endY - startY
    const absX = Math.abs(dx)
    const absY = Math.abs(dy)
    const threshold = 50
    if (absX > threshold && absX > absY) {
      // Geser ke kiri -> bulan berikutnya, ke kanan -> bulan sebelumnya
      if (dx < 0) setViewDate(addMonths(viewDate, 1))
      else setViewDate(addMonths(viewDate, -1))
      swipedAtRef.current = Date.now()
    }
    swipeRef.current = null
  }

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.buttons !== 1) return
    swipeRef.current = { startX: e.clientX, startY: e.clientY }
  }
  const handlePointerMove = (e) => {
    if (!swipeRef.current) return
  }
  const handlePointerUp = (e) => {
    commitSwipe(e.clientX, e.clientY)
  }

  const handleTouchStart = (e) => {
    const t = e.touches[0]
    if (!t) return
    swipeRef.current = { startX: t.clientX, startY: t.clientY }
  }
  const handleTouchMove = (e) => {
    // tidak perlu menyimpan posisi saat bergerak untuk threshold sederhana
  }
  const handleTouchEnd = (e) => {
    const t = e.changedTouches[0]
    if (!t) return
    commitSwipe(t.clientX, t.clientY)
  }

  const todayCount = useMemo(
    () => bookings.filter(b => isSameDay(b.bookingDateTime, today)).length,
    [bookings]
  )

  const monthCount = useMemo(
    () => bookings.filter(b => isSameMonth(b.bookingDateTime, today)).length,
    [bookings]
  )

  const pending = useMemo(
    () => bookings.filter(b => b.status === 'pending'),
    [bookings]
  )

  const pendingSorted = useMemo(
    () => pending
      .slice()
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [pending]
  )

  // Daftar appointment yang akan datang (>= sekarang) dan bukan yang ditolak
  const upcoming = useMemo(
    () => bookings
      .filter(b => new Date(b.bookingDateTime).getTime() >= now.getTime() && b.status === 'approved')
      .slice()
      .sort((a, b) => new Date(a.bookingDateTime).getTime() - new Date(b.bookingDateTime).getTime()),
    [bookings, now]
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

  const handleDelete = async (id) => {
    if (!confirm('Hapus booking ini?')) return
    const updated = await deleteBooking(id)
    setBookings(updated)
    if (selected && selected.id === id) setSelected(null)
  }

  const openDetail = (b) => setSelected(b)
  const closeDetail = () => setSelected(null)

  // Fungsi untuk manual refresh data
  const refreshData = async () => {
    const data = await getSampleBookings()
    setBookings(data)
  }

  // Kalender sederhana bulan berjalan
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const startWeekday = firstDay.getDay() // 0=Sun,6=Sat
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const dayCells = []
  for (let i = 0; i < startWeekday; i++) {
    dayCells.push({ empty: true })
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day)
    const count = bookings.filter(b => isSameDay(b.bookingDateTime, date)).length
    dayCells.push({ day, count, date })
  }
  while (dayCells.length % 7 !== 0) {
    dayCells.push({ empty: true })
  }

  // Theme toggle dipindah ke Layout

  return (
    <div className="dashboard-container">
      <h2>Dashboard</h2>
      <div className="stats">
        <div className="card">
          <div className="card-title">Jumlah booking hari ini</div>
          <div className="card-value">{todayCount}</div>
        </div>
        <div className="card">
          <div className="card-title">Jumlah booking bulan ini</div>
          <div className="card-value">{monthCount}</div>
        </div>
      </div>

      <div
        className="calendar"
        style={{ touchAction: 'pan-y', userSelect: 'none' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="calendar-header">
          <div className="cal-nav" style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <button className="btn" onClick={() => setViewDate(addYears(viewDate, -1))} title="Tahun sebelumnya">« Tahun</button>
            <button className="btn" onClick={() => setViewDate(addMonths(viewDate, -1))} title="Bulan sebelumnya">‹ Bulan</button>
            <div className="cal-title" style={{ fontWeight: 600, minWidth: 180, textAlign: 'center' }}>{formatMonthYear(viewDate)}</div>
            <button className="btn" onClick={() => setViewDate(addMonths(viewDate, 1))} title="Bulan berikutnya">Bulan ›</button>
            <button className="btn" onClick={() => setViewDate(addYears(viewDate, 1))} title="Tahun berikutnya">Tahun »</button>
            <RefreshButton onRefresh={refreshData} className="ms-2" />
          </div>
        </div>
        <div className="calendar-grid">
          {['Ming', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => (
            <div key={d} className="calendar-weekday">{d}</div>
          ))}
          {dayCells.map((cell, idx) => (
            <div
              key={idx}
              className={`calendar-cell ${cell.empty ? 'empty' : ''} ${!cell.empty && selectedDate && isSameDay(cell.date, selectedDate) ? 'selected' : ''} ${!cell.empty && serverToday && isSameDay(cell.date, serverToday) ? 'today' : ''}`}
              role={!cell.empty ? 'button' : undefined}
              tabIndex={!cell.empty ? 0 : undefined}
              onKeyDown={(e) => { if (!cell.empty && e.key === 'Enter') { setSelectedDate(cell.date); setDayModalOpen(true) } }}
              onClick={() => {
                if (!cell.empty) {
                  // Hindari klik yang terjadi segera setelah swipe bulan
                  if (Date.now() - swipedAtRef.current < 200) return
                  setSelectedDate(cell.date)
                  setDayModalOpen(true)
                }
              }}
              style={!cell.empty ? { cursor: 'pointer' } : undefined}
            >
              {!cell.empty && (
                <>
                  <div className="calendar-day">{cell.day}</div>
                  {cell.count > 0 && (
                    <div className="calendar-count">{cell.count} booking</div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {selectedDate && dayModalOpen && (
        <div className="modal-overlay" onClick={() => setDayModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{(serverToday ? isSameDay(selectedDate, serverToday) : isSameDay(selectedDate, today)) ? 'Booking pada hari ini' : `Booking pada ${formatDateID(selectedDate)}`}</h3>
            {(() => {
              const list = bookings
                .filter(b => isSameDay(b.bookingDateTime, selectedDate))
                .slice()
                .sort((a, b) => new Date(a.bookingDateTime).getTime() - new Date(b.bookingDateTime).getTime())
              return list.length === 0 ? (
                <p>Tidak ada booking pada tanggal ini.</p>
              ) : (
                <ul className="approval-list scroll-list-10">
                  {list.map(p => (
                    <li
                      key={p.id}
                      className="approval-item"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter') openDetail(p) }}
                      onClick={() => openDetail(p)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div>
                        <strong>{p.patient}</strong> — {formatDateTimeID(p.bookingDateTime)}
                        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Dipesan: {formatDateTimeID(p.createdAt)}</div>
                        <div style={{ fontSize: '12px' }}>Status: <span className={`badge ${p.status === 'approved' ? 'badge-approved' : p.status === 'rejected' ? 'badge-rejected' : 'badge-pending'}`}>{p.status}</span></div>
                      </div>
                      <div className="approval-actions">
                        <button className="btn btn-view" onClick={(e) => { e.stopPropagation(); openDetail(p) }}>View</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )
            })()}
            <div className="modal-actions">
              <button onClick={() => setDayModalOpen(false)}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      <div className="approval pending-priority">
        <h3 style={{ color: '#e74c3c', fontWeight: 'bold' }}>⚠️ Perlu Persetujuan Segera</h3>
        {(() => {
          const pendingList = pendingSorted
            .slice()
            .sort((a, b) => new Date(a.bookingDateTime).getTime() - new Date(b.bookingDateTime).getTime())
          return pendingList.length === 0 ? (
            <p style={{ color: '#27ae60', fontStyle: 'italic' }}>✅ Semua booking sudah disetujui!</p>
          ) : (
            <ul className="approval-list scroll-list-10">
              {pendingList.map(p => (
                <li
                  key={p.id}
                  className="approval-item pending-highlight"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') openDetail(p) }}
                  onClick={() => openDetail(p)}
                  style={{ 
                    cursor: 'pointer',
                    backgroundColor: '#fff3cd',
                    border: '2px solid #ffc107',
                    borderRadius: '8px',
                    marginBottom: '8px'
                  }}
                >
                  <div>
                    <strong style={{ color: '#e74c3c' }}>{p.patient}</strong> — {formatDateTimeID(p.bookingDateTime)}
                    <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Dipesan: {formatDateTimeID(p.createdAt)}</div>
                    <div style={{ fontSize: '12px' }}>Status: <span className="badge badge-pending" style={{ backgroundColor: '#ffc107', color: '#000', fontWeight: 'bold' }}>PENDING</span></div>
                  </div>
                  <div className="approval-actions">
                    <button className="btn btn-view" onClick={(e) => { e.stopPropagation(); openDetail(p) }}>View</button>
                    <button 
                      className="btn btn-approve" 
                      onClick={(e) => { e.stopPropagation(); handleApprove(p.id) }}
                      style={{ backgroundColor: '#28a745', color: 'white', fontWeight: 'bold' }}
                    >
                      ✓ Approve
                    </button>
                    <button 
                      className="btn btn-reject" 
                      onClick={(e) => { e.stopPropagation(); handleReject(p.id) }}
                      style={{ backgroundColor: '#dc3545', color: 'white', fontWeight: 'bold' }}
                    >
                      ✗ Reject
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )
        })()}
      </div>

      <div className="approval">
        <h3>Janji Temu Hari Ini</h3>
        {(() => {
          const baseToday = serverToday || today
          const list = bookings
            .filter(b => isSameDay(b.bookingDateTime, baseToday) && b.status === 'approved')
            .slice()
            .sort((a, b) => new Date(a.bookingDateTime).getTime() - new Date(b.bookingDateTime).getTime())
          return list.length === 0 ? (
            <p>Tidak ada appointment hari ini.</p>
          ) : (
            <ul className="approval-list scroll-list-10">
              {list.map(p => (
                <li
                  key={p.id}
                  className="approval-item"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') openDetail(p) }}
                  onClick={() => openDetail(p)}
                  style={{ cursor: 'pointer' }}
                >
                  <div>
                    <strong>{p.patient}</strong> — {formatDateTimeID(p.bookingDateTime)}
                    <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Dipesan: {formatDateTimeID(p.createdAt)}</div>
                    <div style={{ fontSize: '12px' }}>Status: <span className={`badge ${p.status === 'approved' ? 'badge-approved' : p.status === 'rejected' ? 'badge-rejected' : 'badge-pending'}`}>{p.status}</span></div>
                  </div>
                  <div className="approval-actions">
                    <button className="btn btn-view" onClick={(e) => { e.stopPropagation(); openDetail(p) }}>View</button>
                    {p.status === 'pending' && (
                      <>
                        <button className="btn btn-approve" onClick={(e) => { e.stopPropagation(); handleApprove(p.id) }}>Approve</button>
                        <button className="btn btn-reject" onClick={(e) => { e.stopPropagation(); handleReject(p.id) }}>Reject</button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )
        })()}
      </div>

      <div className="approval">
        <h3>Janji Temu Mendatang</h3>
        {upcoming.length === 0 ? (
          <p>Tidak ada appointment mendatang.</p>
        ) : (
          <ul className="approval-list scroll-list-10">
            {upcoming.map(p => (
              <li
                key={p.id}
                className="approval-item"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') openDetail(p) }}
                onClick={() => openDetail(p)}
                style={{ cursor: 'pointer' }}
              >
                <div>
                  <strong>{p.patient}</strong> — {formatDateTimeID(p.bookingDateTime)}
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Dipesan: {formatDateTimeID(p.createdAt)}</div>
                  <div style={{ fontSize: '12px' }}>Status: <span className={`badge ${p.status === 'approved' ? 'badge-approved' : p.status === 'rejected' ? 'badge-rejected' : 'badge-pending'}`}>{p.status}</span></div>
                </div>
                <div className="approval-actions">
                  <button className="btn btn-view" onClick={(e) => { e.stopPropagation(); openDetail(p) }}>View</button>
                  {p.status === 'pending' && (
                    <>
                      <button className="btn btn-approve" onClick={(e) => { e.stopPropagation(); handleApprove(p.id) }}>Approve</button>
                      <button className="btn btn-reject" onClick={(e) => { e.stopPropagation(); handleReject(p.id) }}>Reject</button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={closeDetail}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Detail Dokumen / Pasien</h3>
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
            </div>
            <div className="modal-actions">
              <button onClick={async () => {
                const updated = await updateBooking(selected.id, selected)
                setBookings(updated)
                closeDetail()
              }}>Simpan</button>
              <button className="danger" onClick={async () => { const updated = await deleteBooking(selected.id); setBookings(updated); closeDetail(); }}>Hapus</button>
              <button onClick={closeDetail}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}