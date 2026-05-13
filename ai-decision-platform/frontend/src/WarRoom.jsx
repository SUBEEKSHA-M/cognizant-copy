import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import './WarRoom.css'

function WarRoom({ token }) {
  const [scenario, setScenario] = useState('')
  const [loading, setLoading] = useState(false)
  const [simulationResult, setSimulationResult] = useState('')
  const [marketData, setMarketData] = useState(null)
  const wsRef = useRef(null)

  const handleSimulate = (e) => {
    e?.preventDefault()
    if (!scenario.trim()) return

    setLoading(true)
    setSimulationResult('')
    
    const ws = new WebSocket(`ws://localhost:8000/ws/war-room?token=${encodeURIComponent(token)}`)
    wsRef.current = ws

    ws.onopen = () => {
      ws.send(JSON.stringify({ scenario }))
    }

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'message') {
        setSimulationResult(prev => prev + data.content)
        setLoading(false)
      } else if (data.type === 'market_data') {
        setMarketData(data.data)
      }
    }

    ws.onerror = (error) => {
      console.error('War Room WS error:', error)
      setSimulationResult('### ❌ Connection Error\nFailed to connect to the predictive engine.')
      setLoading(false)
    }

    ws.onclose = () => {
      setLoading(false)
    }
  }

  const quickScenarios = [
    "What if the Fed raises interest rates by 0.5%?",
    "What if NVDA's revenue drops 10%?",
    "How does a 20% surge in oil prices affect my tech stocks?",
    "What happens if Bitcoin hits $150k by year end?"
  ]

  return (
    <div className="war-room">
      <div className="war-room-header">
        <h2>🛡️ Predictive Scenario War Room</h2>
        <p>Simulate market shifts and predict portfolio impact using advanced econometric modeling.</p>
      </div>

      <div className="war-room-grid">
        <div className="scenario-input-panel">
          <h3>🛠️ Configure Simulation</h3>
          <form onSubmit={handleSimulate}>
            <textarea
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="Describe your scenario (e.g., 'What if inflation hits 5% and the dollar weakens?')"
              rows={4}
            />
            <button type="submit" disabled={loading || !scenario.trim()}>
              {loading ? '🔮 Running Simulation...' : 'Launch Simulation 🚀'}
            </button>
          </form>

          <div className="quick-scenarios">
            <h4>Quick Presets:</h4>
            <div className="preset-buttons">
              {quickScenarios.map((s, i) => (
                <button key={i} onClick={() => { setScenario(s); }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="simulation-output-panel">
          <h3>📊 Predictive Analysis</h3>
          {!simulationResult && !loading && (
            <div className="empty-state">
              <p>Enter a scenario to see the predictive ripple effects across the market.</p>
            </div>
          )}
          
          {loading && !simulationResult && (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Consulting predictive models...</p>
            </div>
          )}

          {simulationResult && (
            <div className="result-content fade-in">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {simulationResult}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {marketData && (
        <div className="context-snapshot">
          <h4>📍 Live Market Baseline</h4>
          <div className="baseline-stats">
            {marketData.stocks?.map(s => (
              <div key={s.symbol} className="stat">
                <span className="label">{s.symbol}</span>
                <span className="val">${s.price}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default WarRoom
