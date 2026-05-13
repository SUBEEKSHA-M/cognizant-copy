import { useState, useEffect } from 'react'
import { 
  Home as HomeIcon, 
  MessageSquare, 
  LayoutDashboard, 
  LineChart, 
  Swords, 
  TrendingUp, 
  Shield, 
  Users,
  LogOut,
  Presentation
} from 'lucide-react'
import Chat from './Chat.jsx'
import Dashboard from './Dashboard.jsx'
import Login from './Login.jsx'
import Battle from './Battle.jsx'
import MarketTrends from './MarketTrends.jsx'
import WarRoom from './WarRoom.jsx'
import MarketView from './MarketView.jsx'
import Home from './Home.jsx'
import CollaborativeHub from './CollaborativeHub.jsx'
import './App.css'
import './Chat.css'
import './Battle.css'

function App() {
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [activeTab, setActiveTab] = useState('home')
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [isAuthenticated, setIsAuthenticated] = useState(!!token)
  const [marketData, setMarketData] = useState(null)

  // ... (rest of the component logic)
  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      setToken(storedToken)
      setIsAuthenticated(true)
    }

    const urlParams = new URLSearchParams(window.location.search)
    const sharedSessionId = urlParams.get('session')

    if (sharedSessionId && storedToken) {
      const fetchSharedSession = async () => {
        try {
          const response = await fetch(`http://localhost:8000/api/session/${sharedSessionId}`, {
            headers: { 'Authorization': `Bearer ${storedToken}` }
          })
          const data = await response.json()
          if (data && data.messages) {
            setSessionId(sharedSessionId)
            setMessages(data.messages.map(m => typeof m === 'string' ? { role: 'assistant', content: m } : m))
            if (data.market_data) setMarketData(data.market_data)
            setActiveTab('dashboard')
            window.history.replaceState({}, document.title, window.location.pathname)
          }
        } catch (err) {
          console.error("Failed to load shared session", err)
        }
      }
      fetchSharedSession()
    }
  }, [token])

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

  useEffect(() => {
    if (!token) return

    const connectMarketWs = () => {
      const marketWs = new WebSocket(`ws://localhost:8000/ws/market-updates?token=${encodeURIComponent(token)}`)
      marketWs.onmessage = (event) => {
        const data = JSON.parse(event.data)
        setMarketData(data)
      }
      marketWs.onclose = () => {
        console.warn('Market WebSocket closed, reconnecting...')
        setTimeout(connectMarketWs, 3000)
      }
      return marketWs
    }

    const ws = connectMarketWs()
    return () => ws.close()
  }, [token])

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-icon">AX</div>
          <h2>Axiom Hub</h2>
        </div>
        <nav className="tabs">
          <button
            className={activeTab === 'home' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('home')}
          >
            <HomeIcon size={18} /> Home
          </button>
          <button
            className={activeTab === 'chat' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare size={18} /> Intelligence Chat
          </button>
          <button
            className={activeTab === 'dashboard' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button
            className={activeTab === 'markets' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('markets')}
          >
            <LineChart size={18} /> Live Markets
          </button>
          <button
            className={activeTab === 'battle' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('battle')}
          >
            <Swords size={18} /> Battle Arena
          </button>
          <button
            className={activeTab === 'trends' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('trends')}
          >
            <TrendingUp size={18} /> Market Trends
          </button>
          <button
            className={activeTab === 'warroom' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('warroom')}
          >
            <Shield size={18} /> War Room
          </button>
          <button
            className={activeTab === 'hub' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('hub')}
          >
            <Users size={18} /> Collaborative Hub
          </button>
        </nav>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="app-header">
          <h1>{activeTab.toUpperCase()} Session</h1>
          <div className="header-actions">
            <div className="live-badge">● LIVE DATA</div>
          </div>
        </header>

        <div className="content-area">
          {activeTab === 'home' && <Home />}
          {activeTab === 'chat' && (
            <Chat
              setSessionId={setSessionId}
              setMessages={setMessages}
              token={token}
              setActiveTab={setActiveTab}
              setMarketData={setMarketData}
            />
          )}
          {activeTab === 'dashboard' && (
            <Dashboard
              sessionId={sessionId}
              messages={messages}
              token={token}
              marketData={marketData}
            />
          )}
          {activeTab === 'markets' && (
            <MarketView marketData={marketData} />
          )}
          {activeTab === 'battle' && (
            <Battle token={token} onLogout={handleLogout} />
          )}
          {activeTab === 'trends' && (
            <MarketTrends token={token} onLogout={handleLogout} />
          )}
          {activeTab === 'warroom' && (
            <WarRoom token={token} />
          )}
          {activeTab === 'hub' && (
            <CollaborativeHub
              token={token}
              setSessionId={setSessionId}
              setMessages={setMessages}
              setActiveTab={setActiveTab}
              setMarketData={setMarketData}
            />
          )}
        </div>
      </main>
    </div>
  )
}

export default App

