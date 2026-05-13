import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

function Chat({ setSessionId, setMessages, token, messages: parentMessages, setActiveTab, setMarketData }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('idle')
  const [ws, setWs] = useState(null)
  const [marketUpdates, setMarketUpdates] = useState(null)
  const messagesEndRef = useRef(null)
  const wsRef = useRef(null)
  const marketWsRef = useRef(null)

  // Auto-scroll to latest message

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setStatus('loading')
    setActiveTab('dashboard') // Automatically switch to dashboard to see results!
    setMessages([{ 
      role: 'system', 
      content: `### 🤖 AI Analysis Started\nAnalyzing: "${query}"... Please wait while our agents gather insights.`,
      timestamp: new Date().toLocaleTimeString()
    }])

    const timeoutId = setTimeout(() => {
      setLoading(false)
      setStatus('error')
      if (wsRef.current) wsRef.current.close()
    }, 30000) // 30s

    try {
      const chatWs = new WebSocket(`ws://localhost:8000/ws/chat?token=${encodeURIComponent(token)}`)
      wsRef.current = chatWs
      let sessionId = null

      chatWs.onopen = () => {
        console.log('Chat WebSocket opened')
        chatWs.send(JSON.stringify({
          query: query,
          session_id: sessionId
        }))
      }

      chatWs.onmessage = (event) => {
        clearTimeout(timeoutId)
        const data = JSON.parse(event.data)

        if (data.type === 'session_id') {
          sessionId = data.session_id
          setSessionId(sessionId)
        } else if (data.type === 'message') {
          const newMsg = {
            role: 'assistant',
            content: data.content,
            timestamp: new Date().toLocaleTimeString()
          }
          setMessages(prev => [...(prev || []), newMsg])
          setStatus('success')
        } else if (data.type === 'market_data') {
          setMarketData(data.data)
          const marketMsg = {
            role: 'system',
            content: `Market data updated: ${data.data.timestamp}`,
            timestamp: new Date().toLocaleTimeString()
          }
          setMessages(prev => [...(prev || []), marketMsg])
        }
      }

      chatWs.onerror = (error) => {
        clearTimeout(timeoutId)
        console.error('WebSocket error:', error)
        setStatus('error')
        fallbackHttpRequest()
      }

      chatWs.onclose = () => {
        clearTimeout(timeoutId)
        setLoading(false)
      }

    } catch (error) {
      clearTimeout(timeoutId)
      console.error('Error:', error)
      fallbackHttpRequest()
    }

    setQuery('')
  }

  const fallbackHttpRequest = async () => {
    try {
      const response = await axios.post('http://localhost:8000/api/chat', {
        query: query,
        session_id: null
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      setSessionId(response.data.session_id)
      const msgs = response.data.messages || []
      const newMsgs = msgs.map((msg, i) => ({
        role: 'assistant',
        content: msg,
        timestamp: new Date(Date.now() + i * 100).toLocaleTimeString()
      }))
      setMessages(prev => [...(prev || []), ...newMsgs])
      setStatus('success')
      if (response.data.market_data) {
        setMarketData(response.data.market_data)
      }
    } catch (error) {
      console.error('Fallback HTTP error:', error)
      setStatus('error')
    }
    setLoading(false)
  }

  return (
    <div className="chat">
      <h2>💬 Business Decision Query</h2>
      
      {/* Messages */}
      <div className="messages-container">
        {parentMessages && parentMessages.length > 0 && (
          <div className="previous-messages">
            <h4>📋 Previous Sessions</h4>
            {parentMessages.slice(-5).map((msg, i) => (
              <div key={i} className="message mini">
                <small>{msg.role}: {msg.content?.substring(0, 60)}...</small>
              </div>
            ))}
          </div>
        )}
        {parentMessages && parentMessages.length > 0 && <hr />}

        <div className="current-status">
          <h4>💭 Current Session</h4>
        {loading ? (
            <div className="status loading">🤖 AI Agents analyzing your query... Check Dashboard for results!</div>
          ) : status === 'success' ? (
            <div className="status success">✅ Query sent to agents! View live insights in Dashboard.</div>
          ) : status === 'error' ? (
            <div className="status error">❌ Error - try again</div>
          ) : (
            <div className="status idle">Ready for your business decision query → Dashboard</div>
          )}
        </div>
      </div>

      {/* Query Form */}
      <form onSubmit={handleSubmit} className="chat-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="How to increase sales 20%?"
          disabled={loading}
          className="query-input"
        />
        <button type="submit" disabled={loading || !query.trim()}>
          {loading ? '🤖 AI Agents Analyzing...' : 'Send to Agents 🚀'}
        </button>
      </form>
    </div>
  )
}

export default Chat

