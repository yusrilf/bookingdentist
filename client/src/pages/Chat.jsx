import React, { useState, useEffect, useRef } from 'react'
import { Send, MessageSquare, ArrowLeft, Settings, Search, Calendar, Clock, Smile, PlusCircle, Image, FileText, Bookmark, Star } from 'lucide-react'

const Chat = () => {
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [webhookUrl, setWebhookUrl] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')
  const messagesEndRef = useRef(null)
  const [unreadCount, setUnreadCount] = useState(0)

  // Load chat history and webhook URL from sessionStorage
  useEffect(() => {
    const savedMessages = sessionStorage.getItem('chat_messages')
    const savedWebhookUrl = sessionStorage.getItem('webhook_url')
    
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages))
    }
    if (savedWebhookUrl) {
      setWebhookUrl(savedWebhookUrl)
    }
  }, [])

  // Save messages to sessionStorage whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem('chat_messages', JSON.stringify(messages))
    }
  }, [messages])

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          timestamp: userMessage.timestamp,
          webhookUrl: webhookUrl
        })
      })

      const data = await response.json()

      if (response.ok) {
        const botMessage = {
          id: Date.now() + 1,
          text: data.response || 'Pesan berhasil dikirim',
          sender: 'bot',
          timestamp: new Date().toISOString()
        }
        setMessages(prev => [...prev, botMessage])
      } else {
        throw new Error(data.error || 'Gagal mengirim pesan')
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: `Error: ${error.message}`,
        sender: 'bot',
        timestamp: new Date().toISOString(),
        isError: true
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const clearChat = () => {
    setMessages([])
    sessionStorage.removeItem('chat_messages')
  }

  const handleWebhookUrlChange = (e) => {
    const url = e.target.value
    setWebhookUrl(url)
    sessionStorage.setItem('webhook_url', url)
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="hidden md:flex md:flex-col w-64 bg-white border-r border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-purple-800">Booking System</h1>
          <div className="mt-3 relative">
            <input 
              type="text" 
              placeholder="Cari percakapan..." 
              className="w-full pl-9 pr-3 py-2 bg-gray-100 rounded-full text-sm focus:outline-none"
            />
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-2">
            <button className="w-full flex items-center p-3 bg-purple-50 text-purple-800 rounded-lg mb-2">
              <MessageSquare size={18} className="mr-3" />
              <span className="font-medium">Booking Assistant</span>
            </button>
            
            <button className="w-full flex items-center p-3 hover:bg-gray-100 rounded-lg mb-2">
              <Calendar size={18} className="mr-3 text-gray-500" />
              <span className="text-gray-700">Jadwal Saya</span>
            </button>
            
            <button className="w-full flex items-center p-3 hover:bg-gray-100 rounded-lg">
              <Settings size={18} className="mr-3 text-gray-500" />
              <span className="text-gray-700">Pengaturan</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Main Chat Area */}
      <div className="flex flex-col flex-1">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center">
              <button className="md:hidden p-2 mr-2 hover:bg-gray-100 rounded-full">
                <ArrowLeft size={20} />
              </button>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white">
                  <Calendar size={20} />
                </div>
                <div className="ml-3">
                  <h2 className="font-semibold text-gray-800">Booking Assistant</h2>
                  <p className="text-xs text-gray-500">Aktif sekarang</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-600"
              >
                <Settings size={18} />
              </button>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button 
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-2 text-center text-sm font-medium ${
                activeTab === 'chat' 
                  ? 'text-purple-700 border-b-2 border-purple-700' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Percakapan
            </button>
            <button 
              onClick={() => setActiveTab('schedule')}
              className={`flex-1 py-2 text-center text-sm font-medium ${
                activeTab === 'schedule' 
                  ? 'text-purple-700 border-b-2 border-purple-700' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Jadwal
            </button>
            <button 
              onClick={() => setActiveTab('info')}
              className={`flex-1 py-2 text-center text-sm font-medium ${
                activeTab === 'info' 
                  ? 'text-purple-700 border-b-2 border-purple-700' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Info
            </button>
          </div>
        </div>

        {/* Settings Panel (collapsible) */}
        {showSettings && (
          <div className="bg-white border-b border-gray-200 p-3 shadow-md">
            <div className="flex flex-col space-y-3">
              <h3 className="font-medium text-gray-700">Pengaturan</h3>
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
                  Webhook URL:
                </label>
                <input
                  type="url"
                  value={webhookUrl}
                  onChange={handleWebhookUrlChange}
                  placeholder="https://your-webhook-url.com/endpoint"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div className="flex justify-end">
                <button
                  onClick={clearChat}
                  className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm transition-colors"
                >
                  Hapus Percakapan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{
          background: 'linear-gradient(135deg, #f9f9f9 0%, #f0f0f0 100%)',
        }}>
          {/* Date indicator */}
          <div className="flex justify-center my-3">
            <div className="bg-white text-gray-500 text-xs px-4 py-1 rounded-full shadow-sm border border-gray-200">
              Hari ini
            </div>
          </div>

          {messages.length === 0 ? (
            <div className="text-center mt-20">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
                <Calendar size={32} />
              </div>
              <p className="text-lg font-medium text-gray-700">Selamat datang di Booking Assistant</p>
              <p className="text-sm text-gray-500 mt-1">Mulai percakapan untuk memesan jadwal Anda</p>
              
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button className="bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 shadow-sm">
                  Pesan jadwal baru
                </button>
                <button className="bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 shadow-sm">
                  Lihat jadwal tersedia
                </button>
                <button className="bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 shadow-sm">
                  Bantuan
                </button>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message, index) => (
                <div key={message.id}>
                  {/* Show unread message indicator if needed */}
                  {index === messages.length - unreadCount - 1 && unreadCount > 0 && (
                    <div className="flex justify-center my-2">
                      <div className="bg-purple-100 text-purple-700 text-xs px-4 py-1 rounded-full shadow-sm border border-purple-200">
                        {unreadCount} Pesan Baru
                      </div>
                    </div>
                  )}
                  
                  <div className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
                    {message.sender !== 'user' && (
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white mr-2 self-end">
                        <Calendar size={16} />
                      </div>
                    )}
                    
                    <div className={`max-w-xs lg:max-w-md`}>
                      {/* Modern Message Bubble */}
                      <div className={`px-4 py-3 shadow-sm ${
                        message.sender === 'user'
                          ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl rounded-tr-none'
                          : message.isError
                            ? 'bg-red-50 text-red-800 border border-red-100 rounded-2xl rounded-tl-none'
                            : 'bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-tl-none'
                      }`}>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.text}</p>
                        <div className="flex items-center justify-end mt-1 space-x-1">
                          <p className={`text-xs ${
                            message.sender === 'user' 
                              ? 'text-purple-100' 
                              : message.isError
                                ? 'text-red-500'
                                : 'text-gray-400'
                          }`}>
                            {formatTime(message.timestamp)}
                          </p>
                          {message.sender === 'user' && (
                            <div className="flex space-x-0">
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" className="text-purple-100 w-3 h-3">
                                <path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                              </svg>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Message Actions */}
                      {message.sender !== 'user' && (
                        <div className="flex mt-1 space-x-2 justify-start">
                          <button className="text-xs text-gray-500 hover:text-purple-600 flex items-center">
                            <Star size={12} className="mr-1" />
                            <span>Simpan</span>
                          </button>
                          <button className="text-xs text-gray-500 hover:text-purple-600 flex items-center">
                            <Bookmark size={12} className="mr-1" />
                            <span>Tandai</span>
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {message.sender === 'user' && (
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 ml-2 self-end">
                        <span className="text-xs font-medium">Anda</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
          
          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white mr-2 self-end">
                <Calendar size={16} />
              </div>
              <div className="max-w-xs lg:max-w-md">
                <div className="bg-white text-gray-800 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 bg-white p-4">
          <div className="flex flex-col space-y-3">
            <div className="flex space-x-2">
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                <PlusCircle size={20} />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                <Image size={20} />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                <FileText size={20} />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                <Calendar size={20} />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                <Clock size={20} />
              </button>
              <button className="ml-auto p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                <Smile size={20} />
              </button>
            </div>
            
            <div className="flex items-center">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ketik pesan Anda..."
                className="flex-1 border-0 bg-gray-100 rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                className={`ml-2 p-3 rounded-full ${
                  inputMessage.trim() && !isLoading
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md hover:shadow-lg'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                disabled={!inputMessage.trim() || isLoading}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Chat