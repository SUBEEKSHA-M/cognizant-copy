import { useState, useEffect } from 'react'
import Chat from './Chat.jsx'
import Dashboard from './Dashboard.jsx'
import Login from './Login.jsx'
import './App.css'
import './Chat.css'


function App() {
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [activeTab, setActiveTab] = useState('chat')
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [isAuthenticated, setIsAuthenticated] = useState(!!token)

  // Check for existing token on app load
  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      setToken(storedToken)
      setIsAuthenticated(true)
    }
  }, [])

  const handleLogin = (newToken) => {
    setToken(newToken)
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setIsAuthenticated(false)
    setSessionId(null)
    setMessages([])
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI Decision Intelligence Platform</h1>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </header>

      <div className="tabs">
        <button
          className={activeTab === 'chat' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('chat')}
        >
          Chat
        </button>
        <button
          className={activeTab === 'dashboard' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
      </div>

      {activeTab === 'chat' && (
        <Chat setSessionId={setSessionId} setMessages={setMessages} token={token} setActiveTab={setActiveTab} />
      )}
      {activeTab === 'dashboard' && (
        <Dashboard sessionId={sessionId} messages={messages} token={token} />
      )}
    </div>
  )
}

export default App

