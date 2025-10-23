// API untuk mengelola appointments/bookings
// Selaraskan dengan .env: utamakan VITE_API_URL, fallback ke VITE_API_BASE, lalu localhost
const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE || 'http://localhost:3001'

/**
 * Mengambil semua appointments/bookings dari database
 * @returns {Promise<Array>} Daftar appointments
 */
export async function listAppointments() {
  try {
    const res = await fetch(`${API_BASE}/api/bookings`)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }
    const data = await res.json()
    
    // Transform data dari database ke format yang digunakan di frontend
    return data.map(booking => ({
      id: booking.id,
      patientName: booking.patient,
      patientPhone: booking.phone,
      patientAddress: booking.address,
      patientGender: booking.gender,
      patientNik: booking.nik,
      patientRelation: booking.relation,
      patientFamilyHead: booking.familyHead,
      patientBirthPlace: booking.birthPlace,
      patientDob: booking.dob,
      patientMaritalStatus: booking.maritalStatus,
      patientJob: booking.job,
      patientEducation: booking.education,
      doctorId: booking.doctor_id,
      doctorName: booking.doctor_name || 'Belum ditentukan', // Akan diisi jika ada join dengan tabel doctors
      specialization: booking.specialization || 'Umum',
      service: booking.service,
      date: booking.bookingDateTime ? new Date(booking.bookingDateTime).toISOString().split('T')[0] : '',
      time: booking.bookingDateTime ? new Date(booking.bookingDateTime).toTimeString().slice(0, 5) : '',
      status: booking.status,
      notes: booking.notes || '',
      createdAt: booking.createdAt,
      bookingDateTime: booking.bookingDateTime
    }))
  } catch (error) {
    console.error('Error fetching appointments:', error)
    throw new Error('Gagal mengambil daftar appointments: ' + error.message)
  }
}

/**
 * Mengambil detail appointment berdasarkan ID
 * @param {string|number} id - ID appointment
 * @returns {Promise<Object>} Detail appointment
 */
export async function getAppointment(id) {
  try {
    const res = await fetch(`${API_BASE}/api/bookings/${id}`)
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('Appointment tidak ditemukan')
      }
      throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }
    const booking = await res.json()
    
    // Transform data dari database ke format yang digunakan di frontend
    return {
      id: booking.id,
      patientName: booking.patient,
      patientPhone: booking.phone,
      patientAddress: booking.address,
      patientGender: booking.gender,
      patientNik: booking.nik,
      patientRelation: booking.relation,
      patientFamilyHead: booking.familyHead,
      patientBirthPlace: booking.birthPlace,
      patientDob: booking.dob,
      patientMaritalStatus: booking.maritalStatus,
      patientJob: booking.job,
      patientEducation: booking.education,
      doctorId: booking.doctor_id,
      doctorName: booking.doctor_name || 'Belum ditentukan',
      specialization: booking.specialization || 'Umum',
      service: booking.service,
      date: booking.bookingDateTime ? new Date(booking.bookingDateTime).toISOString().split('T')[0] : '',
      time: booking.bookingDateTime ? new Date(booking.bookingDateTime).toTimeString().slice(0, 5) : '',
      status: booking.status,
      notes: booking.notes || '',
      createdAt: booking.createdAt,
      bookingDateTime: booking.bookingDateTime
    }
  } catch (error) {
    console.error('Error fetching appointment:', error)
    throw new Error('Gagal mengambil detail appointment: ' + error.message)
  }
}

/**
 * Membuat appointment baru
 * @param {Object} appointmentData - Data appointment baru
 * @returns {Promise<Object>} Appointment yang dibuat
 */
export async function createAppointment(appointmentData) {
  try {
    // Transform data dari frontend ke format database
    const payload = {
      patient: appointmentData.patientName,
      gender: appointmentData.patientGender || 'Laki-laki',
      nik: appointmentData.patientNik || '',
      relation: appointmentData.patientRelation || '',
      familyHead: appointmentData.patientFamilyHead || '',
      address: appointmentData.patientAddress || '',
      birthPlace: appointmentData.patientBirthPlace || '',
      dob: appointmentData.patientDob || null,
      maritalStatus: appointmentData.patientMaritalStatus || 'Belum Menikah',
      job: appointmentData.patientJob || '',
      education: appointmentData.patientEducation || '',
      phone: appointmentData.patientPhone,
      service: appointmentData.service,
      doctor_id: appointmentData.doctorId || null,
      bookingDateTime: appointmentData.bookingDateTime || `${appointmentData.date}T${appointmentData.time}:00`,
      status: appointmentData.status || 'pending',
      notes: appointmentData.notes || ''
    }

    const res = await fetch(`${API_BASE}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }

    const created = await res.json()
    return getAppointment(created.id) // Return transformed data
  } catch (error) {
    console.error('Error creating appointment:', error)
    throw new Error('Gagal membuat appointment: ' + error.message)
  }
}

/**
 * Memperbarui appointment
 * @param {string|number} id - ID appointment
 * @param {Object} changes - Perubahan data
 * @returns {Promise<Object>} Appointment yang diperbarui
 */
export async function updateAppointment(id, changes) {
  try {
    // Transform data dari frontend ke format database jika diperlukan
    const payload = {}
    
    if (changes.patientName !== undefined) payload.patient = changes.patientName
    if (changes.patientPhone !== undefined) payload.phone = changes.patientPhone
    if (changes.patientAddress !== undefined) payload.address = changes.patientAddress
    if (changes.patientGender !== undefined) payload.gender = changes.patientGender
    if (changes.patientNik !== undefined) payload.nik = changes.patientNik
    if (changes.patientRelation !== undefined) payload.relation = changes.patientRelation
    if (changes.patientFamilyHead !== undefined) payload.familyHead = changes.patientFamilyHead
    if (changes.patientBirthPlace !== undefined) payload.birthPlace = changes.patientBirthPlace
    if (changes.patientDob !== undefined) payload.dob = changes.patientDob
    if (changes.patientMaritalStatus !== undefined) payload.maritalStatus = changes.patientMaritalStatus
    if (changes.patientJob !== undefined) payload.job = changes.patientJob
    if (changes.patientEducation !== undefined) payload.education = changes.patientEducation
    if (changes.doctorId !== undefined) payload.doctor_id = changes.doctorId
    if (changes.service !== undefined) payload.service = changes.service
    if (changes.status !== undefined) payload.status = changes.status
    if (changes.notes !== undefined) payload.notes = changes.notes
    
    // Handle date and time changes
    if (changes.date !== undefined || changes.time !== undefined) {
      const currentAppointment = await getAppointment(id)
      const date = changes.date || currentAppointment.date
      const time = changes.time || currentAppointment.time
      payload.bookingDateTime = `${date}T${time}:00`
    } else if (changes.bookingDateTime !== undefined) {
      payload.bookingDateTime = changes.bookingDateTime
    }

    const res = await fetch(`${API_BASE}/api/bookings/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('Appointment tidak ditemukan')
      }
      throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }

    const updated = await res.json()
    return getAppointment(updated.id) // Return transformed data
  } catch (error) {
    console.error('Error updating appointment:', error)
    throw new Error('Gagal memperbarui appointment: ' + error.message)
  }
}

/**
 * Menghapus appointment
 * @param {string|number} id - ID appointment
 * @returns {Promise<boolean>} Status penghapusan
 */
export async function deleteAppointment(id) {
  try {
    const res = await fetch(`${API_BASE}/api/bookings/${id}`, {
      method: 'DELETE'
    })

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('Appointment tidak ditemukan')
      }
      throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }

    return true
  } catch (error) {
    console.error('Error deleting appointment:', error)
    throw new Error('Gagal menghapus appointment: ' + error.message)
  }
}

/**
 * Mengambil daftar dokter untuk dropdown
 * @returns {Promise<Array>} Daftar dokter
 */
export async function listDoctors() {
  try {
    const res = await fetch(`${API_BASE}/api/doctors`)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }
    return await res.json()
  } catch (error) {
    console.error('Error fetching doctors:', error)
    throw new Error('Gagal mengambil daftar dokter: ' + error.message)
  }
}

/**
 * Mengambil daftar layanan untuk dropdown
 * @returns {Promise<Array>} Daftar layanan
 */
export async function listServices() {
  try {
    const res = await fetch(`${API_BASE}/api/services`)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }
    return await res.json()
  } catch (error) {
    console.error('Error fetching services:', error)
    throw new Error('Gagal mengambil daftar layanan: ' + error.message)
  }
}