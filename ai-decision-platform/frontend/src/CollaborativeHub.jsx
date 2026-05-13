import { useState, useEffect } from 'react'
import axios from 'axios'
import './CollaborativeHub.css'

function CollaborativeHub({ token, setSessionId, setMessages, setActiveTab, setMarketData }) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [members] = useState([
    { name: 'Admin User', status: 'Online', role: 'CIO' },
    { name: 'Sarah Chen', status: 'Online', role: 'Macro Strategist' },
    { name: 'Michael Ross', status: 'Away', role: 'Quant Analyst' },
    { name: 'Elena Vance', status: 'Offline', role: 'Risk Auditor' }
  ])

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/sessions', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setSessions(response.data.reverse())
      } catch (err) {
        console.error("Failed to fetch sessions", err)
      } finally {
        setLoading(false)
      }
    }
    fetchSessions()
  }, [token])

  const openSession = async (sid) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/session/${sid}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = response.data
      if (data && data.messages) {
        setSessionId(sid)
        setMessages(data.messages.map(m => typeof m === 'string' ? { role: 'assistant', content: m } : m))
        if (data.market_data) setMarketData(data.market_data)
        setActiveTab('dashboard')
      }
    } catch (err) {
      alert("Failed to load session")
    }
  }

  return (
    <div className="collaborative-hub">
      <div className="hub-header">
        <h2>🤝 Team Collaborative Hub</h2>
        <p>Sync with your team and review shared strategic insights.</p>
      </div>

      <div className="hub-content">
        {/* Members Section */}
        <div className="hub-section members-section">
          <h3>👥 Team Members</h3>
          <div className="members-list">
            {members.map((member, i) => (
              <div key={i} className="member-card">
                <div className={`status-dot ${member.status.toLowerCase()}`}></div>
                <div className="member-info">
                  <div className="member-name">{member.name}</div>
                  <div className="member-role">{member.role}</div>
                </div>
                <div className="status-label">{member.status}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Shared Library Section */}
        <div className="hub-section library-section">
          <h3>📚 Shared Intelligence Library</h3>
          {loading ? (
            <div className="loading">Loading team library...</div>
          ) : sessions.length === 0 ? (
            <div className="empty">No shared insights found. Start a chat to create one!</div>
          ) : (
            <div className="sessions-list">
              {sessions.map((session) => (
                <div key={session.id} className="session-item" onClick={() => openSession(session.id)}>
                  <div className="session-meta">
                    <span className="user-badge">👤 {session.user}</span>
                    <span className="timestamp">{new Date(session.timestamp).toLocaleDateString()}</span>
                  </div>
                  <div className="session-query">"{session.query}"</div>
                  <div className="session-action">Open Report ➔</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CollaborativeHub
