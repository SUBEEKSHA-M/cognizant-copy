import { useState, useEffect, useRef } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import './Dashboard.css'

const COLORS = ['#60a5fa', '#34d399', '#fbbf24', '#f87171']

function Dashboard({ messages, sessionId, token, marketData }) {
  const messagesEndRef = useRef(null)
  const [showStats, setShowStats] = useState(true)

  // Auto-scroll to latest message when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (!messages.length) return <div className="dashboard empty-state"><h2>Insights will appear here once you start chatting...</h2></div>

  // Enhanced parsing from AI agent messages
  // 1. Verdict Awareness (Synchronize stats with AI logic)
  const allMessagesText = (messages || []).map(m => {
    if (typeof m === 'string') return m.toUpperCase();
    return (m.content || '').toUpperCase();
  }).join(" ")
  
  // Robust Regex for NO-GO (handles various hyphens and spaces)
  const noGoRegex = /NO[-‑— ]?GO/i;
  const goRegex = /VERDICT:?\s*GO|DECISION:?\s*GO/i;
  
  const isNoGo = noGoRegex.test(allMessagesText)
  const isGo = goRegex.test(allMessagesText)

  // 2. Ultra-Sensitive Scanner (Unified Stocks & Crypto)
  const mentionedSymbols = new Set()
  const allStocks = marketData?.stocks || []
  const allCrypto = marketData?.crypto || []
  const allAssets = [...allStocks, ...allCrypto]
  
  // Master list of all trackable symbols
  const tickerList = allAssets.length > 0 
    ? allAssets.map(s => (s.symbol || "").toUpperCase())
    : ["AAPL", "GOOGL", "NVDA", "TSLA", "MSFT", "AMZN", "META", "NFLX", "BTC-USD", "ETH-USD", "SOL-USD", "RELIANCE.NS", "TCS.NS", "INFY.NS", "SPY", "^NSEI"]

  const recentMessages = [...(messages || [])].slice(-10).reverse()
  for (const msg of recentMessages) {
    const text = (typeof msg === 'string' ? msg : (msg.content || '')).toUpperCase()
    tickerList.forEach(ticker => {
      const baseTicker = ticker.split('.')[0]
      if (baseTicker && text.includes(baseTicker)) {
        const regex = new RegExp(`\\b${baseTicker}\\b`, 'i')
        if (regex.test(text)) {
          mentionedSymbols.add(ticker)
        }
      }
    })
    if (mentionedSymbols.size > 0) break
  }

  const symbolsToShow = Array.from(mentionedSymbols)

  // 3. Dynamic Stats Alignment (NO-GO vs GO vs Momentum)
  let growthBoost = 1.0
  let riskLevel = 0.3
  
  const highRiskArr = allAssets.filter(s => s.technicals?.rsi > 70)
  const lowRiskArr = allAssets.filter(s => s.technicals?.rsi < 30)
  let confidence = Math.round(85 + (highRiskArr.length * -5) + (lowRiskArr.length * 2))

  if (isNoGo) {
    confidence = 32
    riskLevel = 0.88
    growthBoost = 0.75
  } else if (isGo) {
    confidence = 94
    riskLevel = 0.12
    growthBoost = 1.65
  } else {
    if (allMessagesText.includes('RISK') || allMessagesText.includes('WARNING')) {
      riskLevel = 0.6
      confidence = Math.min(confidence, 65)
    }
  }

  // 4. Surgical Filter (Unified Context)
  let liveAssets = []
  if (symbolsToShow.length > 0) {
    liveAssets = allAssets.filter(s => symbolsToShow.includes(s.symbol))
  } 
  
  if (liveAssets.length === 0) {
    liveAssets = allStocks.slice(0, 5) // Fallback to main stocks if no context
  }
  
  // 5. Asset Valuation & Forecast
  const salesData = liveAssets.map(s => ({
    name: s.symbol || "Unknown",
    sales: s.price || 0,
    forecast: (s.price || 0) * (isNoGo ? 0.92 : (isGo ? 1.15 : 1.05))
  }))

  // 6. Trend Prediction
  const trendData = liveAssets.map(s => ({
    month: s.symbol || "Unknown",
    value: s.price || 0,
    change: parseFloat(s.change_percent || s.change_24h) || 0
  }))

  // 7. Risk Distribution (STRATEGIC OVERRIDE)
  let riskHighCount = liveAssets.filter(s => (s.technicals?.rsi || 0) > 70).length
  let riskLowCount = liveAssets.filter(s => (s.technicals?.rsi || 0) < 30).length
  
  if (isNoGo) {
    riskHighCount = liveAssets.length || 1
    riskLowCount = 0
  }

  const riskMedCount = Math.max(0, liveAssets.length - riskHighCount - riskLowCount)

  const riskData = [
    { name: 'Low Risk Zone', value: riskLowCount },
    { name: 'Neutral Zone', value: riskMedCount },
    { name: 'High Risk Zone', value: riskHighCount },
  ].filter(d => d.value > 0)

  const contextTitle = symbolsToShow.length > 0 
    ? symbolsToShow.join(' vs ') 
    : "General Market Context"

  const handleShare = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?session=${sessionId}`
    navigator.clipboard.writeText(shareUrl)
      .then(() => alert("🚀 Share Link Copied! Send this link to your team for collaborative review."))
      .catch(err => console.error("Failed to copy link", err))
  }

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

  const handleDownloadPDF = async () => {
    try {
      const doc = new jsPDF();
      
      // Zero-Tolerance Professional Cleaner
      const cleanForPDF = (str) => {
        if (!str) return "";
        return str
          // 1. Strip LaTeX and Math Code
          .replace(/\\\[|\\\]|\\\(|\\\)/g, "")
          .replace(/\\sum|\\sqrt|\\frac|\\bar|\\approx|\\Delta|\\sigma/gi, "")
          .replace(/\{|\}/g, "")
          // 2. Strip Markdown and Technical Symbols
          .replace(/[#*|_|\\|/]/g, "")
          // 3. Strip Non-ASCII (Emojis)
          .replace(/[^\x00-\x7F\n]/g, "")
          // 4. Final Spacing Cleanup
          .replace(/\s+/g, " ")
          .trim();
      };

      // Strict Executive Filter (Removes AI "Self-Talk")
      const extractReportContent = (text) => {
        const startTag = /\[START_?REPORT\]/i;
        const endTag = /\[END_?REPORT\]/i;
        
        let report = text;
        const startMatch = text.match(startTag);
        const endMatch = text.match(endTag);
        
        if (startMatch && endMatch) {
          report = text.substring(startMatch.index + startMatch[0].length, endMatch.index).trim();
        } else if (startMatch) {
          report = text.substring(startMatch.index + startMatch[0].length).trim();
        }

        // AGGRESSIVE: Remove any lines that sound like AI brainstorming
        return report.split('\n').filter(line => {
          const l = line.toLowerCase();
          if (l.includes("we need to")) return false;
          if (l.includes("let's draft")) return false;
          if (l.includes("will present in")) return false;
          if (l.includes("synthesize multiple")) return false;
          if (l.includes("user provided")) return false;
          if (l.includes("ok. let's")) return false;
          if (l.includes("wrap in tags")) return false;
          if (l.includes("incorporate data")) return false;
          return true;
        }).join('\n');
      };

      // 1. Branded Header
      doc.setFillColor(15, 23, 42); 
      doc.rect(0, 0, 210, 45, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("AI STRATEGIC DECISION REPORT", 105, 20, { align: 'center' });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Session ID: ${sessionId || 'GLOBAL'} | Timestamp: ${new Date().toLocaleString()}`, 105, 32, { align: 'center' });

      // 2. Executive Summary Stats
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("Executive Summary", 15, 60);
      
      const statsData = [
        ["Confidence Score", `${confidence}%`],
        ["Projected Growth Boost", `${Math.round(growthBoost * 100)}%`],
        ["Risk Exposure", `${(riskLevel * 100).toFixed(0)}%`]
      ];

      autoTable(doc, {
        startY: 65,
        head: [["Key Performance Indicator", "AI Assessment"]],
        body: statsData,
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229] },
        styles: { font: "helvetica" }
      });

      // 3. Technical Intelligence Heatmap
      if (marketData && marketData.stocks) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("AI Technical Intelligence", 15, doc.lastAutoTable.finalY + 15);
        
        const techData = marketData.stocks
          .filter(s => s.technicals)
          .map(s => [s.symbol, cleanForPDF(s.technicals.trend), s.technicals.rsi, `$${s.technicals.sma_20}`]);

        autoTable(doc, {
          startY: doc.lastAutoTable.finalY + 20,
          head: [["Symbol", "Trend", "RSI (14)", "SMA 20"]],
          body: techData,
          theme: 'striped',
          headStyles: { fillColor: [16, 185, 129] },
          styles: { font: "helvetica" }
        });
      }

      // 4. Intelligence Feed (Strictly Filtered Text)
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text("AI Intelligence Feed & Insights", 15, 20);
      
      let currentY = 30;

      messages.forEach(msg => {
        const fullText = typeof msg === 'string' ? msg : msg.content || "";
        const reportOnly = extractReportContent(fullText);
        if (!reportOnly || reportOnly.length < 10) return;

        const rawLines = reportOnly.split('\n');
        
        // Message Header (Agent Name)
        doc.setFont("helvetica", "bold");
        doc.setTextColor(67, 56, 202); 
        doc.text(`Strategic Update - ${new Date().toLocaleDateString()}`, 15, currentY);
        currentY += 8;

        doc.setFont("helvetica", "normal");
        doc.setTextColor(30, 41, 59);

        rawLines.forEach(line => {
          const cleanLine = cleanForPDF(line);
          if (!cleanLine || cleanLine.length < 2) return;

          // Detect bullet points or headers
          const isBullet = cleanLine.trim().startsWith('-') || cleanLine.trim().match(/^\d+\./);
          const xPos = isBullet ? 22 : 15;
          const isHeader = cleanLine.length < 60 && (cleanLine.includes('Analyst') || cleanLine.includes('Roadmap') || cleanLine.includes('Audit') || cleanLine.includes('Summary'));
          
          doc.setFont("helvetica", isHeader ? "bold" : "normal");
          doc.setFontSize(isHeader ? 11 : 10);

          const splitLines = doc.splitTextToSize(cleanLine, isBullet ? 173 : 180);
          
          if (currentY + (splitLines.length * 6) > 280) {
            doc.addPage();
            currentY = 20;
          }

          doc.text(splitLines, xPos, currentY);
          currentY += (splitLines.length * 5) + 3;
        });

        currentY += 10; 
        doc.setDrawColor(203, 213, 225);
        doc.line(15, currentY - 5, 195, currentY - 5);
      });

      doc.save(`Professional_Strategy_Report_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error("PDF generation failed", err);
      alert("Strategic PDF generation failed. Using standard export.");
    }
  };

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
    <div className="dashboard" id="dashboard-report">
      <div className="dashboard-header">
        <h2>Decision Insights & Predictions</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="export-btn" onClick={handleShare} style={{ background: '#a78bfa', color: '#fff' }}>
            🔗 Share Session
          </button>
          <button className="export-btn" onClick={handleExport} style={{ background: 'rgba(255,255,255,0.05)' }}>
            Export JSON
          </button>
          <button className="export-btn" onClick={handleDownloadPDF} style={{ background: '#60a5fa', color: '#fff' }}>
            Download PDF Report
          </button>
        </div>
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

      {/* AI Technical Intelligence Heatmap */}
      {marketData && marketData.stocks && (
        <div className="technical-heatmap">
          <h3>🧠 AI Technical Intelligence</h3>
          <div className="heatmap-grid">
            {marketData.stocks.filter(s => s.technicals).map((stock, i) => (
              <div key={`tech-${i}`} className="heatmap-card">
                <div className="card-header">
                  <span className="symbol">{stock.symbol}</span>
                  <span className={`trend-badge ${stock.technicals.trend.toLowerCase()}`}>
                    {stock.technicals.trend}
                  </span>
                </div>
                <div className="metric">
                  <span className="label">RSI (14)</span>
                  <div className="gauge-container">
                    <div 
                      className="gauge-fill" 
                      style={{ 
                        width: `${stock.technicals.rsi}%`,
                        backgroundColor: stock.technicals.rsi > 70 ? '#ff4d4d' : stock.technicals.rsi < 30 ? '#00ff88' : '#00d2ff'
                      }}
                    ></div>
                  </div>
                  <span className="value">{stock.technicals.rsi}</span>
                </div>
                <div className="metric">
                  <span className="label">SMA 20</span>
                  <span className="value">${stock.technicals.sma_20}</span>
                </div>
                <div className="signal-note">
                  {stock.technicals.rsi > 70 ? '⚠️ OVERBOUGHT' : stock.technicals.rsi < 30 ? '🔥 OVERSOLD' : '✅ NEUTRAL'}
                </div>
              </div>
            ))}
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
          <h3>Asset Valuation: {contextTitle}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={salesData}>
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" domain={['auto', 'auto']} />
              <Tooltip cursor={{fill: 'rgba(255,255,255,0.1)'}} contentStyle={{backgroundColor: '#1f2937', border: 'none', borderRadius: '8px'}} />
              <Legend />
              <Bar name="Current Price" dataKey="sales" fill="#60a5fa" radius={[4, 4, 0, 0]} />
              <Bar name="AI Forecast (24h)" dataKey="forecast" fill="#34d399" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart">
          <h3>Momentum Trend: {contextTitle}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData}>
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" domain={['auto', 'auto']} />
              <Tooltip contentStyle={{backgroundColor: '#1f2937', border: 'none', borderRadius: '8px'}} />
              <Line name="Price Action" type="monotone" dataKey="value" stroke="#8b9ef8" strokeWidth={3} dot={{r: 4, fill: '#8b9ef8'}} activeDot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="chart full-width" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ alignSelf: 'flex-start' }}>RSI Risk Map: {contextTitle}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={riskData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                {riskData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.name.includes('High') ? '#ef4444' : entry.name.includes('Low') ? '#10b981' : '#60a5fa'} stroke="rgba(255,255,255,0.1)" />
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

