import { Router } from 'express'

const router = Router()

/**
 * POST /api/send-message
 * Endpoint untuk mengirim pesan ke webhook eksternal
 * 
 * Body:
 * - message: string (pesan dari user)
 * - timestamp: string (waktu kirim dalam ISO format)
 * - webhookUrl: string (URL webhook tujuan)
 */
router.post('/send-message', async (req, res) => {
  try {
    const { message, timestamp, webhookUrl } = req.body

    // Validasi input
    if (!message || !message.trim()) {
      return res.status(400).json({
        error: 'Pesan tidak boleh kosong'
      })
    }

    if (!webhookUrl || !webhookUrl.trim()) {
      return res.status(400).json({
        error: 'URL webhook tidak boleh kosong'
      })
    }

    // Validasi format URL
    try {
      new URL(webhookUrl)
    } catch (error) {
      return res.status(400).json({
        error: 'Format URL webhook tidak valid'
      })
    }

    // Payload yang akan dikirim ke webhook
    const payload = {
      message: message.trim(),
      timestamp: timestamp || new Date().toISOString(),
      source: 'dentist-dashboard-chat',
      user_id: req.headers['x-user-id'] || 'anonymous'
    }

    console.log(`[CHAT] Mengirim pesan ke webhook: ${webhookUrl}`)
    console.log(`[CHAT] Payload:`, payload)

    // Kirim request ke webhook dengan timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 detik timeout

    try {
      const webhookResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Dentist-Dashboard-Chat/1.0'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      // Log response dari webhook
      console.log(`[CHAT] Webhook response status: ${webhookResponse.status}`)

      let webhookData = null
      const contentType = webhookResponse.headers.get('content-type')
      
      if (contentType && contentType.includes('application/json')) {
        try {
          webhookData = await webhookResponse.json()
          console.log(`[CHAT] Webhook response data:`, webhookData)
        } catch (parseError) {
          console.warn(`[CHAT] Gagal parse JSON response dari webhook:`, parseError.message)
        }
      } else {
        const textResponse = await webhookResponse.text()
        console.log(`[CHAT] Webhook response text:`, textResponse)
        webhookData = { message: textResponse }
      }

      if (!webhookResponse.ok) {
        throw new Error(`Webhook returned ${webhookResponse.status}: ${webhookResponse.statusText}`)
      }

      // Ekstrak response message dari webhook
      let responseMessage = 'Pesan berhasil dikirim'
      
      if (webhookData) {
        // Coba berbagai format response yang mungkin
        responseMessage = webhookData.response || 
                         webhookData.message || 
                         webhookData.reply || 
                         webhookData.text ||
                         webhookData.data?.message ||
                         (typeof webhookData === 'string' ? webhookData : responseMessage)
      }

      res.json({
        success: true,
        response: responseMessage,
        timestamp: new Date().toISOString(),
        webhook_status: webhookResponse.status
      })

    } catch (fetchError) {
      clearTimeout(timeoutId)
      
      if (fetchError.name === 'AbortError') {
        console.error(`[CHAT] Webhook timeout: ${webhookUrl}`)
        return res.status(408).json({
          error: 'Webhook timeout - tidak ada response dalam 30 detik'
        })
      }

      console.error(`[CHAT] Error calling webhook:`, fetchError.message)
      
      // Jika webhook error, tetap return success tapi dengan pesan error
      res.json({
        success: false,
        response: `Error dari webhook: ${fetchError.message}`,
        timestamp: new Date().toISOString(),
        webhook_error: true
      })
    }

  } catch (error) {
    console.error('[CHAT] Error in send-message endpoint:', error)
    res.status(500).json({
      error: 'Terjadi kesalahan server',
      detail: error.message
    })
  }
})

/**
 * GET /api/chat/health
 * Health check endpoint untuk chat service
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'chat',
    timestamp: new Date().toISOString()
  })
})

/**
 * POST /api/chat/test-webhook
 * Endpoint untuk test webhook connectivity
 */
router.post('/test-webhook', async (req, res) => {
  try {
    const { webhookUrl } = req.body

    if (!webhookUrl) {
      return res.status(400).json({
        error: 'URL webhook diperlukan'
      })
    }

    // Validasi format URL
    try {
      new URL(webhookUrl)
    } catch (error) {
      return res.status(400).json({
        error: 'Format URL webhook tidak valid'
      })
    }

    const testPayload = {
      message: 'Test connection from Dentist Dashboard',
      timestamp: new Date().toISOString(),
      test: true
    }

    console.log(`[CHAT] Testing webhook: ${webhookUrl}`)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 detik untuk test

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Dentist-Dashboard-Chat/1.0'
        },
        body: JSON.stringify(testPayload),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      res.json({
        success: true,
        status: response.status,
        statusText: response.statusText,
        accessible: response.ok,
        timestamp: new Date().toISOString()
      })

    } catch (fetchError) {
      clearTimeout(timeoutId)
      
      res.json({
        success: false,
        error: fetchError.message,
        accessible: false,
        timestamp: new Date().toISOString()
      })
    }

  } catch (error) {
    console.error('[CHAT] Error in test-webhook endpoint:', error)
    res.status(500).json({
      error: 'Terjadi kesalahan server',
      detail: error.message
    })
  }
})

export default router