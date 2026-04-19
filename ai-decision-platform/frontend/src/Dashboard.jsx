import { useState, useEffect, useRef } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import './Dashboard.css'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

function Dashboard({ messages, sessionId, token }) {
  const messagesEndRef = useRef(null)
  const [showStats, setShowStats] = useState(true)

  // Auto-scroll to latest message when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (!messages.length) return <div className="dashboard"><h2>📊 Insights will appear here</h2></div>

  // Enhanced parsing from AI agent messages
  let growthBoost = 1
  let riskLevel = 0.3
  let agentCount = { analyst: 0, strategy: 0, risk: 0 }
  
  messages.forEach(msg => {
const text = (typeof msg === 'string' ? msg : (msg.content || '')).toLowerCase()

    if (text.includes('marketing') || text.includes('growth') || text.includes('increase')) growthBoost = 1.5
    if (text.includes('high cost') || text.includes('uncertain') || text.includes('high')) riskLevel = 0.6
    if (text.includes('low') || text.includes('stable')) riskLevel = 0.2
    if (text.includes('analyst') || text.includes('data')) agentCount.analyst++
    if (text.includes('strategy') || text.includes('growth')) agentCount.strategy++
    if (text.includes('risk') || text.includes('cost')) agentCount.risk++
  })

  const salesData = [
    { name: 'Q1', sales: 200 },
    { name: 'Q2', sales: 300 },
    { name: 'Q3', sales: 450 * growthBoost },
    { name: 'Q4', sales: 600 * growthBoost },
  ]

  const trendData = [
    { month: 'Jan', value: 100 },
    { month: 'Feb', value: 150 },
    { month: 'Mar', value: 250 * growthBoost },
    { month: 'Apr', value: 350 * growthBoost },
    { month: 'May', value: 500 },
  ]

  const riskData = [
    { name: 'Low', value: 60 * (1 - riskLevel) },
    { name: 'Medium', value: 25 },
    { name: 'High', value: 15 * riskLevel },
  ]

  const confidence = Math.round(85 + (riskLevel * -20))

  const handleExport = () => {
    const data = {
      sessionId,
      timestamp: new Date().toISOString(),
      confidence,
      growthBoost,
      riskLevel,
      agentStats: agentCount,
      insights: messages,
      predictions: { salesData, trendData, riskData }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-insights-${sessionId || 'no-session'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="dashboard">
      <h2>📈 Decision Insights & Predictions</h2>
      
      <button className="export-btn" onClick={handleExport}>
        💾 Export Insights JSON
      </button>

      <div className="confidence">
        <div>🧠 Confidence Score: {confidence}%</div>
      </div>

      {showStats && (
        <div className="stats">
          <div className="stat">
            <div style={{fontSize: '2rem'}}>📊 {messages.length}</div>
            <div>Total Insights</div>
          </div>
          <div className="stat">
            <div style={{fontSize: '2rem'}}>📈 {Math.round(growthBoost * 100)}%</div>
            <div>Growth Boost</div>
          </div>
          <div className="stat">
            <div style={{fontSize: '2rem'}}>⚠️ {(riskLevel * 100).toFixed(0)}%</div>
            <div>Risk Level</div>
          </div>
        </div>
      )}

      <div className="live-messages">
        <h4>💭 Live Agent Responses</h4>
        <div className="messages-scroll">
          {messages.slice(-10).map((msg, index) => (
            <div key={index} className={`message ${typeof msg === 'string' ? 'assistant' : msg.role || 'assistant'}`}>
              <span className="timestamp">
                {typeof msg === 'string' ? '' : (msg.timestamp || new Date().toLocaleTimeString())}
              </span>
              <p>{typeof msg === 'string' ? msg : msg.content || msg}</p>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="charts">
        <div className="chart">
          <h3>💰 Sales Forecast (AI Predicted)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="sales" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart">
          <h3>📉 Trend Prediction</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#00C49F" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="chart">
          <h3>⚠️ Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={riskData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8">
                {riskData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

