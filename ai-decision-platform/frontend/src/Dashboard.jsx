import { useState, useEffect, useRef } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import './Dashboard.css'

const COLORS = ['#60a5fa', '#34d399', '#fbbf24', '#f87171']

function Dashboard({ messages, sessionId, token }) {
  const messagesEndRef = useRef(null)
  const [showStats, setShowStats] = useState(true)

  // Auto-scroll to latest message when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (!messages.length) return <div className="dashboard empty-state"><h2>Insights will appear here once you start chatting...</h2></div>

  // Enhanced parsing from AI agent messages
  let growthBoost = 1
  let riskLevel = 0.3
  let agentCount = { analyst: 0, strategy: 0, risk: 0 }
  
  messages.forEach(msg => {
    const text = (typeof msg === 'string' ? msg : (msg.content || '')).toLowerCase()

    if (text.includes('marketing') || text.includes('growth') || text.includes('increase') || text.includes('buy')) growthBoost = 1.5
    if (text.includes('high cost') || text.includes('uncertain') || text.includes('high') || text.includes('risk-off')) riskLevel = 0.6
    if (text.includes('low') || text.includes('stable') || text.includes('risk-on')) riskLevel = 0.2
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

  const formatMessage = (msg) => {
    let text = typeof msg === 'string' ? msg : msg.content || msg;
    // Replace Markdown headers and bolding with basic HTML
    let formatted = text.replace(/###\s(.*?)\n/g, '<strong style="color: #f472b6; font-size: 1.1em;">$1</strong><br/>');
    formatted = formatted.replace(/###\s(.*)/g, '<strong style="color: #f472b6; font-size: 1.1em;">$1</strong>');
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong style="color: #a78bfa;">$1</strong>');
    formatted = formatted.replace(/\n/g, '<br/>');
    return { __html: formatted };
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Decision Insights & Predictions</h2>
        <button className="export-btn" onClick={handleExport}>
          Export Insights JSON
        </button>
      </div>

      <div className="confidence">
        Confidence Score: {confidence}%
      </div>

      {showStats && (
        <div className="stats">
          <div className="stat">
            <div className="stat-value">{messages.length}</div>
            <div className="stat-label">Total Insights</div>
          </div>
          <div className="stat">
            <div className="stat-value">{Math.round(growthBoost * 100)}%</div>
            <div className="stat-label">Growth Boost</div>
          </div>
          <div className="stat">
            <div className="stat-value">{(riskLevel * 100).toFixed(0)}%</div>
            <div className="stat-label">Risk Level</div>
          </div>
        </div>
      )}

      <div className="live-messages">
        <h4>Live Agent Feed</h4>
        <div className="messages-scroll">
          {messages.slice(-10).map((msg, index) => (
            <div key={index} className="message">
              <span className="timestamp" style={{fontSize: '0.8rem', color: '#9ca3af', display: 'block', marginBottom: '4px'}}>
                {typeof msg === 'string' ? new Date().toLocaleTimeString() : (msg.timestamp || new Date().toLocaleTimeString())}
              </span>
              <div dangerouslySetInnerHTML={formatMessage(msg)} />
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="charts">
        <div className="chart">
          <h3>Sales Forecast (AI Predicted)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={salesData}>
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip cursor={{fill: 'rgba(255,255,255,0.1)'}} contentStyle={{backgroundColor: '#1f2937', border: 'none', borderRadius: '8px'}} />
              <Bar dataKey="sales" fill="#60a5fa" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart">
          <h3>Trend Prediction</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData}>
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{backgroundColor: '#1f2937', border: 'none', borderRadius: '8px'}} />
              <Line type="monotone" dataKey="value" stroke="#34d399" strokeWidth={3} dot={{r: 4, fill: '#34d399'}} activeDot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="chart full-width" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ alignSelf: 'flex-start' }}>Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={riskData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                {riskData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.1)" />
                ))}
              </Pie>
              <Tooltip contentStyle={{backgroundColor: '#1f2937', border: 'none', borderRadius: '8px'}} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

