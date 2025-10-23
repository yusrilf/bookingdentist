import { useEffect, useState, useMemo } from 'react'
import '../App.css'
import { 
  listAppointments, 
  updateAppointment, 
  deleteAppointment, 
  listDoctors, 
  listServices 
} from '../utils/appointmentsApi.js'
import { getDoctorServices } from '../utils/doctorApi.js'

export default function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [services, setServices] = useState([])
  const [doctorServices, setDoctorServices] = useState([]) // Layanan dokter yang dipilih
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [selectedSpecialization, setSelectedSpecialization] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('asc')
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [updating, setUpdating] = useState(false)

  // Load data dari database
  async function refresh() {
    setLoading(true)
    setError('')
    try {
      const [appointmentsData, doctorsData, servicesData] = await Promise.all([
        listAppointments(),
        listDoctors(),
        listServices()
      ])
      
      setAppointments(appointmentsData)
      setDoctors(doctorsData)
      setServices(servicesData)
      
      console.log('Appointments loaded:', appointmentsData.length, 'items')
    } catch (e) {
      console.error('Error loading appointments:', e)
      setError(String(e?.message || e))
    } finally {
      setLoading(false)
    }
  }

  // Load layanan dokter ketika dokter dipilih
  async function loadDoctorServices(doctorId) {
    if (!doctorId) {
      setDoctorServices([])
      return
    }
    
    try {
      const services = await getDoctorServices(doctorId)
      setDoctorServices(services)
      console.log('Doctor services loaded:', services)
    } catch (e) {
      console.error('Error loading doctor services:', e)
      setDoctorServices([])
    }
  }

  // Handle perubahan pilihan dokter
  const handleDoctorChange = async (doctorName) => {
    setSelectedDoctor(doctorName)
    
    if (doctorName) {
      // Cari doctor_id berdasarkan nama
      const doctor = doctors.find(d => d.name === doctorName)
      if (doctor) {
        await loadDoctorServices(doctor.id)
      } else {
        setDoctorServices([])
      }
    } else {
      setDoctorServices([])
    }
  }

  useEffect(() => { 
    refresh() 
  }, [])

  // Auto-refresh data setiap 30 detik untuk mendeteksi perubahan
  useEffect(() => {
    const interval = setInterval(() => {
      refresh()
    }, 30000) // 30 detik
    return () => clearInterval(interval)
  }, [])

  // Handle status update
  async function handleStatusUpdate(appointmentId, newStatus) {
    if (updating) return
    
    setUpdating(true)
    setError('')
    try {
      await updateAppointment(appointmentId, { status: newStatus })
      await refresh() // Refresh data setelah update
      
      // Update selected appointment jika sedang dibuka
      if (selectedAppointment && selectedAppointment.id === appointmentId) {
        const updatedAppointment = appointments.find(apt => apt.id === appointmentId)
        if (updatedAppointment) {
          setSelectedAppointment({ ...updatedAppointment, status: newStatus })
        }
      }
    } catch (e) {
      console.error('Error updating appointment status:', e)
      setError(String(e?.message || e))
    } finally {
      setUpdating(false)
    }
  }

  // Handle delete appointment
  async function handleDelete(appointmentId) {
    if (!confirm('Apakah Anda yakin ingin menghapus appointment ini?')) return
    if (updating) return
    
    setUpdating(true)
    setError('')
    try {
      await deleteAppointment(appointmentId)
      await refresh() // Refresh data setelah delete
      
      // Close modal jika appointment yang dihapus sedang dibuka
      if (selectedAppointment && selectedAppointment.id === appointmentId) {
        setSelectedAppointment(null)
      }
    } catch (e) {
      console.error('Error deleting appointment:', e)
      setError(String(e?.message || e))
    } finally {
      setUpdating(false)
    }
  }

  // Memoized unique values untuk filter - menggunakan data dari database
  const uniqueDoctors = useMemo(() => {
    // Menggunakan data doctors dari database, bukan dari appointments
    return doctors.filter(doctor => doctor.active).map(doctor => doctor.name)
  }, [doctors])

  const uniqueSpecializations = useMemo(() => {
    // Menggunakan data specialization dari doctors table
    const specializations = [...new Set(doctors
      .filter(doctor => doctor.active && doctor.specialization)
      .map(doctor => doctor.specialization)
    )]
    return specializations.filter(Boolean)
  }, [doctors])

  // Filter dan sort appointments
  const filteredAndSortedAppointments = useMemo(() => {
    let filtered = appointments.filter(apt => {
      // Filter berdasarkan dokter - cari berdasarkan doctor_id atau nama dokter
      const doctorMatch = !selectedDoctor || 
        (apt.doctorName && apt.doctorName === selectedDoctor) ||
        (apt.doctor_name && apt.doctor_name === selectedDoctor) ||
        (apt.doctor_id && doctors.find(d => d.id === apt.doctor_id && d.name === selectedDoctor))
      
      // Filter berdasarkan spesialisasi - cari dari data dokter
      let specializationMatch = !selectedSpecialization
      if (selectedSpecialization && apt.doctor_id) {
        const doctor = doctors.find(d => d.id === apt.doctor_id)
        specializationMatch = doctor && doctor.specialization === selectedSpecialization
      } else if (selectedSpecialization) {
        // Fallback untuk data lama yang mungkin punya field specialization langsung
        specializationMatch = apt.specialization === selectedSpecialization
      }
      
      return doctorMatch && specializationMatch
    })

    // Sort berdasarkan pilihan
    filtered.sort((a, b) => {
      let aValue, bValue
      
      switch (sortBy) {
        case 'date':
          aValue = new Date(a.bookingDateTime || `${a.date} ${a.time}`)
          bValue = new Date(b.bookingDateTime || `${b.date} ${b.time}`)
          break
        case 'patient':
          aValue = (a.patientName || a.patient || '').toLowerCase()
          bValue = (b.patientName || b.patient || '').toLowerCase()
          break
        case 'doctor':
          aValue = (a.doctorName || a.doctor_name || '').toLowerCase()
          bValue = (b.doctorName || b.doctor_name || '').toLowerCase()
          break
        case 'status':
          aValue = (a.status || '').toLowerCase()
          bValue = (b.status || '').toLowerCase()
          break
        default:
          return 0
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1
      return 0
    })

    return filtered
  }, [appointments, selectedDoctor, selectedSpecialization, sortBy, sortOrder])

  // Helper functions
  function getStatusBadge(status) {
    const statusMap = {
      'pending': 'badge-pending',
      'confirmed': 'badge-approved', 
      'approved': 'badge-approved',
      'completed': 'badge-approved',
      'cancelled': 'badge-rejected',
      'declined': 'badge-rejected'
    }
    return statusMap[status] || 'badge-pending'
  }

  function formatDateTime(bookingDateTime, date, time) {
    try {
      if (bookingDateTime) {
        const dt = new Date(bookingDateTime)
        return {
          date: dt.toLocaleDateString('id-ID'),
          time: dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        }
      } else if (date && time) {
        return {
          date: new Date(date).toLocaleDateString('id-ID'),
          time: time
        }
      }
      return { date: '-', time: '-' }
    } catch (e) {
      console.error('Error formatting date:', e)
      return { date: '-', time: '-' }
    }
  }

  function getPatientName(appointment) {
    return appointment.patientName || appointment.patient || '-'
  }

  function getDoctorName(appointment) {
    // Prioritas: cari dari database doctors berdasarkan doctor_id
    if (appointment.doctor_id) {
      const doctor = doctors.find(d => d.id === appointment.doctor_id)
      if (doctor) return doctor.name
    }
    // Fallback ke field nama dokter langsung
    return appointment.doctorName || appointment.doctor_name || '-'
  }

  function getSpecialization(appointment) {
    // Cari spesialisasi dari database doctors berdasarkan doctor_id
    if (appointment.doctor_id) {
      const doctor = doctors.find(d => d.id === appointment.doctor_id)
      if (doctor && doctor.specialization) return doctor.specialization
    }
    // Fallback ke field specialization langsung (untuk data lama)
    return appointment.specialization || '-'
  }

  function getServiceName(appointment) {
    return appointment.service || appointment.serviceName || '-'
  }

  function getStatusText(status) {
    const statusTextMap = {
      'pending': 'Menunggu',
      'confirmed': 'Dikonfirmasi',
      'approved': 'Disetujui', 
      'completed': 'Selesai',
      'cancelled': 'Dibatalkan',
      'declined': 'Ditolak'
    }
    return statusTextMap[status] || 'Tidak Diketahui'
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (timeStr) => {
    return timeStr
  }

  const viewDetails = (appointment) => {
    setSelectedAppointment(appointment)
  }

  const closeModal = () => {
    setSelectedAppointment(null)
  }

  const updateStatus = async (id, newStatus) => {
    setError('')
    try {
      // Simulasi API call
      await new Promise(resolve => setTimeout(resolve, 500))
      setAppointments(prev => prev.map(apt => 
        apt.id === id ? { ...apt, status: newStatus } : apt
      ))
      if (selectedAppointment && selectedAppointment.id === id) {
        setSelectedAppointment(prev => ({ ...prev, status: newStatus }))
      }
    } catch (e) {
      setError(String(e?.message || e))
    }
  }

  return (
    <div>
      <h2>Janji Temu</h2>
      {/* Error Message */}
      {error && (
        <div className="error-message" style={{ 
          background: '#fee', 
          color: '#c33', 
          padding: '12px', 
          borderRadius: '4px', 
          marginBottom: '20px',
          border: '1px solid #fcc'
        }}>
          <strong>Error:</strong> {error}
          <button 
            onClick={() => setError('')}
            style={{ 
              float: 'right', 
              background: 'none', 
              border: 'none', 
              color: '#c33', 
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          color: '#666' 
        }}>
          <div>Memuat data appointments...</div>
        </div>
      )}

      {/* Filter Section */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Filter & Urutkan</div>
        <div className="detail-grid">
          <div className="label">Dokter</div>
          <select value={selectedDoctor} onChange={(e) => handleDoctorChange(e.target.value)}>
            <option value="">Semua Dokter</option>
            {uniqueDoctors.map(doctor => (
              <option key={doctor} value={doctor}>{doctor}</option>
            ))}
          </select>

          <div className="label">Spesialisasi</div>
          <select value={selectedSpecialization} onChange={(e) => setSelectedSpecialization(e.target.value)}>
            <option value="">Semua Spesialisasi</option>
            {uniqueSpecializations.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>

          {/* Tampilkan layanan dokter yang dipilih */}
          {selectedDoctor && doctorServices.length > 0 && (
            <>
              <div className="label">Layanan Dokter</div>
              <div style={{ 
                padding: '8px', 
                backgroundColor: '#f8f9fa', 
                borderRadius: '4px',
                border: '1px solid #dee2e6'
              }}>
                {doctorServices.map((service, index) => (
                  <span key={service.id} style={{ 
                    display: 'inline-block',
                    backgroundColor: '#007bff',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    marginRight: '4px',
                    marginBottom: '4px'
                  }}>
                    {service.name}
                  </span>
                ))}
              </div>
            </>
          )}

          <div className="label">Urutkan Berdasarkan</div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">Tanggal & Waktu</option>
            <option value="patient">Nama Pasien</option>
            <option value="doctor">Nama Dokter</option>
            <option value="status">Status</option>
          </select>

          <div className="label">Urutan</div>
          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="asc">Naik (A-Z, Lama-Baru)</option>
            <option value="desc">Turun (Z-A, Baru-Lama)</option>
          </select>
        </div>
      </div>

      {/* Appointments List */}
      {!loading && (
        <div className="card">
          <div className="card-title">
            Daftar Janji Temu ({filteredAndSortedAppointments.length})
            <button 
              className="btn btn-view" 
              onClick={refresh}
              disabled={updating}
              style={{ marginLeft: '10px' }}
            >
              {updating ? 'Memperbarui...' : 'Refresh'}
            </button>
          </div>
          
          {filteredAndSortedAppointments.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px', 
              color: '#666' 
            }}>
              {appointments.length === 0 
                ? 'Belum ada data appointment' 
                : 'Tidak ada appointment yang sesuai dengan filter'
              }
            </div>
          ) : (
            <div className="scroll-list-10">
              <table className="booking-table">
                <thead>
                  <tr>
                    <th>Pasien</th>
                    <th>Dokter</th>
                    <th>Layanan</th>
                    <th>Tanggal & Waktu</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSortedAppointments.map(appointment => {
                    const { date, time } = formatDateTime(
                      appointment.bookingDateTime, 
                      appointment.date, 
                      appointment.time
                    )
                    
                    return (
                      <tr key={appointment.id}>
                        <td>{getPatientName(appointment)}</td>
                        <td>{getDoctorName(appointment)}</td>
                        <td>{getServiceName(appointment)}</td>
                        <td>
                          <div>{date}</div>
                          <div style={{ fontSize: '0.9em', color: '#666' }}>{time}</div>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(appointment.status)}`}>
                            {getStatusText(appointment.status)}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button 
                              className="btn btn-view" 
                              onClick={() => setSelectedAppointment(appointment)}
                              disabled={updating}
                            >
                              Detail
                            </button>
                            {appointment.status === 'pending' && (
                              <>
                                <button 
                                  className="btn btn-approve" 
                                  onClick={() => handleStatusUpdate(appointment.id, 'confirmed')}
                                  disabled={updating}
                                >
                                  Konfirmasi
                                </button>
                                <button 
                                  className="btn btn-reject" 
                                  onClick={() => handleStatusUpdate(appointment.id, 'cancelled')}
                                  disabled={updating}
                                >
                                  Batalkan
                                </button>
                              </>
                            )}
                            {appointment.status === 'confirmed' && (
                              <button 
                                className="btn btn-approve" 
                                onClick={() => handleStatusUpdate(appointment.id, 'completed')}
                                disabled={updating}
                              >
                                Selesai
                              </button>
                            )}
                            <button 
                              className="btn btn-delete" 
                              onClick={() => handleDelete(appointment.id)}
                              disabled={updating}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Detail Modal */}
      {selectedAppointment && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-title" style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>
              Detail Janji Temu
            </div>
            
            <div className="detail-grid">
              <div className="label">Nama Pasien</div>
              <div>{getPatientName(selectedAppointment)}</div>

              <div className="label">No. Telepon</div>
              <div>{selectedAppointment.phone || selectedAppointment.patientPhone || '-'}</div>

              <div className="label">Alamat</div>
              <div>{selectedAppointment.address || selectedAppointment.patientAddress || '-'}</div>

              <div className="label">NIK</div>
              <div>{selectedAppointment.nik || '-'}</div>

              <div className="label">Jenis Kelamin</div>
              <div>{selectedAppointment.gender || '-'}</div>

              <div className="label">Dokter</div>
              <div>{getDoctorName(selectedAppointment)}</div>

              <div className="label">Spesialisasi</div>
              <div>{getSpecialization(selectedAppointment)}</div>

              <div className="label">Layanan</div>
              <div>{getServiceName(selectedAppointment)}</div>

              <div className="label">Tanggal</div>
              <div>{formatDate(selectedAppointment.date)}</div>

              <div className="label">Waktu</div>
              <div>{formatTime(selectedAppointment.time)}</div>

              <div className="label">Status</div>
              <div>
                <span className={`badge ${getStatusBadge(selectedAppointment.status)}`}>
                  {getStatusText(selectedAppointment.status)}
                </span>
              </div>

              <div className="label">Catatan</div>
              <div>{selectedAppointment.notes || '-'}</div>

              <div className="label">Dibuat</div>
              <div>
                {selectedAppointment.createdAt 
                  ? new Date(selectedAppointment.createdAt).toLocaleString('id-ID')
                  : '-'
                }
              </div>
            </div>

            <div className="modal-actions">
              {selectedAppointment.status === 'pending' && (
                <>
                  <button 
                    className="btn btn-approve" 
                    onClick={() => {
                      handleStatusUpdate(selectedAppointment.id, 'confirmed')
                      closeModal()
                    }}
                    disabled={updating}
                  >
                    Konfirmasi
                  </button>
                  <button 
                    className="btn btn-reject" 
                    onClick={() => {
                      handleStatusUpdate(selectedAppointment.id, 'cancelled')
                      closeModal()
                    }}
                    disabled={updating}
                  >
                    Batalkan
                  </button>
                </>
              )}
              {selectedAppointment.status === 'confirmed' && (
                <button 
                  className="btn btn-approve" 
                  onClick={() => {
                    handleStatusUpdate(selectedAppointment.id, 'completed')
                    closeModal()
                  }}
                  disabled={updating}
                >
                  Tandai Selesai
                </button>
              )}
              <button 
                className="btn btn-delete" 
                onClick={() => {
                  handleDelete(selectedAppointment.id)
                  closeModal()
                }}
                disabled={updating}
              >
                Hapus
              </button>
              <button className="btn btn-view" onClick={closeModal}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}