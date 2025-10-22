import { useState } from 'react'

export default function RefreshButton({ onRefresh, className = '' }) {
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    if (isRefreshing) return
    
    setIsRefreshing(true)
    try {
      await onRefresh()
      console.log('Manual refresh completed')
    } catch (error) {
      console.error('Manual refresh failed:', error)
      alert('Gagal refresh data: ' + error.message)
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <button
      onClick={handleRefresh}
      disabled={isRefreshing}
      className={`
        inline-flex items-center px-4 py-2 
        bg-blue-600 hover:bg-blue-700 
        disabled:bg-blue-400 disabled:cursor-not-allowed
        text-white font-medium text-sm 
        rounded-lg shadow-sm hover:shadow-md
        transition-all duration-200 ease-in-out
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        ${className}
      `}
      title="Refresh data booking"
    >
      <svg 
        className={`w-3 h-3 mr-2 ${isRefreshing ? 'animate-spin' : ''}`}
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
        />
      </svg>
      {isRefreshing ? 'Memperbarui...' : 'Refresh'}
    </button>
  )
}