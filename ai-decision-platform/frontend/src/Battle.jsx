import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Sword, Shield, TrendingUp, AlertCircle, Zap, Cpu, Search, FileDown } from 'lucide-react';
import './Battle.css';

const Battle = ({ token, onLogout }) => {
  const [symbol1, setSymbol1] = useState('AAPL');
  const [symbol2, setSymbol2] = useState('TSLA');
  const [loading, setLoading] = useState(false);
  const [battleResult, setBattleResult] = useState(null);
  const [combinedHistory, setCombinedHistory] = useState([]);
  const [error, setError] = useState(null);
  const [loadingStage, setLoadingStage] = useState('');

  const handleDownloadPDF = async () => {
    try {
      setLoadingStage('Generating Professional Report...');
      const doc = new jsPDF();
      
      // Zero-Tolerance Professional Cleaner
      const cleanForPDF = (str) => {
        if (!str) return "";
        // Aggressively remove redundant text tables (lines with | or ---)
        if (str.includes('|') || str.includes('---')) return "";
        
        return str
          // 1. Strip LaTeX and Math Code
          .replace(/\\\[|\\\]|\\\(|\\\)/g, "")
          .replace(/\\text|\\approx|\\Delta|\\sum|\\frac|\\sqrt/gi, "")
          .replace(/\{|\}/g, "")
          // 2. Strip Markdown and Technical Symbols
          .replace(/[#*|_|\\|/]/g, "")
          // 3. Strip Non-ASCII (Emojis)
          .replace(/[^\x00-\x7F\n]/g, "")
          .trim();
      };

      // 1. Branded Header
      doc.setFillColor(10, 10, 18);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("STOCK BATTLE INTELLIGENCE REPORT", 105, 20, { align: 'center' });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleString()} | Battle ID: BT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`, 105, 30, { align: 'center' });

      // 2. The Combatants
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text(`Comparison: ${symbol1} vs ${symbol2}`, 15, 55);
      
      // 3. Technical Data Table
      const diffPrice = (battleResult.symbol1.price - battleResult.symbol2.price).toFixed(2);
      const tableData = [
        ["Metric", symbol1, symbol2, "Difference"],
        ["Current Price", `$${battleResult.symbol1.price.toLocaleString()}`, `$${battleResult.symbol2.price.toLocaleString()}`, `$${Math.abs(diffPrice)}`],
        ["Daily Change %", battleResult.symbol1.change_percent, battleResult.symbol2.change_percent, "---"],
      ];

      autoTable(doc, {
        startY: 65,
        head: [tableData[0]],
        body: tableData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [58, 123, 213] },
        styles: { font: "helvetica", fontSize: 10, cellPadding: 6 },
        columnStyles: {
          0: { cellWidth: 50 },
          1: { cellWidth: 40 },
          2: { cellWidth: 40 },
          3: { cellWidth: 40 }
        }
      });

      // 4. AI Analysis Text
      let currentY = doc.lastAutoTable.finalY + 15;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("AI Strategic Breakdown", 15, currentY);
      currentY += 10;
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      
      battleResult.analysis.forEach(msg => {
        const rawLines = msg.content.split('\n');
        
        rawLines.forEach(line => {
          const cleanLine = cleanForPDF(line);
          if (!cleanLine || cleanLine.length < 3) return;
          
          const isWinner = cleanLine.toUpperCase().includes("THE WINNER");
          const splitText = doc.splitTextToSize(cleanLine, 180);
          
          // Check for page overflow
          if (currentY + (splitText.length * 7) > 280) {
            doc.addPage();
            currentY = 20;
          }
          
          if (isWinner) {
            currentY += 5;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.setTextColor(255, 0, 128); // Hot Pink for Winner
            doc.text(splitText, 105, currentY, { align: 'center' });
            currentY += 12;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
          } else {
            doc.text(splitText, 15, currentY);
            currentY += (splitText.length * 6) + 2;
          }
        });
      });

      doc.save(`Battle_Report_${symbol1}_vs_${symbol2}.pdf`);
      setLoadingStage('');
    } catch (err) {
      console.error("PDF generation failed", err);
      alert("Professional PDF generation failed. Using basic export.");
      setLoadingStage('');
    }
  };

  const runBattle = async () => {
    if (!symbol1 || !symbol2) {
      setError("Please enter two valid stock symbols.");
      return;
    }

    setLoading(true);
    setError(null);
    setBattleResult(null);
    setLoadingStage('Initializing Combat Arena...');

    try {
      // Step 1: AI Analysis (The long part)
      setLoadingStage('AI Board is gathering real-time intelligence...');
      const response = await axios.post('http://localhost:8000/api/battle',
        { symbol1: symbol1.trim(), symbol2: symbol2.trim() },
        { 
          headers: { Authorization: `Bearer ${token}` },
          timeout: 300000 // 5 minute patience
        }
      );
      
      setBattleResult(response.data);
      
      // Step 2: Fetch history for charts
      setLoadingStage('Syncing historical market trends...');
      const [hist1, hist2] = await Promise.all([
        axios.get(`http://localhost:8000/api/market-history/${symbol1}`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`http://localhost:8000/api/market-history/${symbol2}`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      // Combine history for the chart
      const combined = hist1.data.map((item, index) => ({
        date: item.date,
        [symbol1]: item.price,
        [symbol2]: hist2.data[index]?.price || 0
      }));

      setCombinedHistory(combined);
      setBattleResult(response.data);
      setLoadingStage('');

    } catch (err) {
      console.error("Battle failed", err);
      
      // Handle session expiration (401)
      if (err.response?.status === 401) {
        alert("Your session has expired. Please login again.");
        if (onLogout) onLogout();
        return;
      }

      let errMsg = `Connection Error: ${err.message || "Failed to reach intelligence bridge"}`;
      
      if (err.response) {
        errMsg = `Server Error (${err.response.status}): `;
        if (err.response.data?.detail) {
          if (Array.isArray(err.response.data.detail)) {
            errMsg += err.response.data.detail.map(d => d.msg).join(', ');
          } else {
            errMsg += err.response.data.detail;
          }
        } else {
          errMsg += "Unknown server error";
        }
      }
      
      setError(errMsg);
      setLoadingStage('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="battle-container">
      <div className="battle-header">
        <h2>⚔️ Stock Battle Arena</h2>
        <p>Quantitative Showdown: Deploy AI agents to compare market assets in real-time.</p>
      </div>

      <div className="battle-inputs">
        <div className="input-group">
          <label><Cpu size={14} style={{marginRight: 5}} /> Competitor A</label>
          <input
            type="text"
            value={symbol1}
            onChange={(e) => setSymbol1(e.target.value.toUpperCase())}
            placeholder="AAPL"
          />
        </div>
        
        <div className="vs-badge">VS</div>
        
        <div className="input-group">
          <label><Cpu size={14} style={{marginRight: 5}} /> Competitor B</label>
          <input
            type="text"
            value={symbol2}
            onChange={(e) => setSymbol2(e.target.value.toUpperCase())}
            placeholder="TSLA"
          />
        </div>

        <button className="battle-btn" onClick={runBattle} disabled={loading}>
          {loading ? (
            <span style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
              <Zap className="spin-icon" size={18} /> ANALYZING
            </span>
          ) : 'START BATTLE'}
        </button>
      </div>

      {error && (
        <div className="battle-error">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="loading-arena">
          <div className="arena-spinner"></div>
          <h4>{loadingStage}</h4>
          <p>Analyzing price gaps, volume momentum, and sentiment trends...</p>
        </div>
      )}

      {battleResult && !loading && (
        <div className="battle-results" id="battle-report-content">
          <div className="stats-grid">
            <div className="stat-card competitor-1">
              <div className="tag">ALPHA</div>
              <h3>{battleResult.symbol1.symbol}</h3>
              <div className="price">${battleResult.symbol1.price.toLocaleString()}</div>
              <div className={`change ${battleResult.symbol1.change >= 0 ? 'up' : 'down'}`}>
                {battleResult.symbol1.change_percent}
              </div>
            </div>

            <div className="stat-card competitor-2">
              <div className="tag">BETA</div>
              <h3>{battleResult.symbol2.symbol}</h3>
              <div className="price">${battleResult.symbol2.price.toLocaleString()}</div>
              <div className={`change ${battleResult.symbol2.change >= 0 ? 'up' : 'down'}`}>
                {battleResult.symbol2.change_percent}
              </div>
            </div>
          </div>

          <div className="chart-section">
            <h3><TrendingUp size={20} style={{marginRight: 10, verticalAlign: 'middle'}} /> 30-Day Combat Performance</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={combinedHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#666" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#666" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: 'rgba(20, 20, 30, 0.95)', 
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '12px',
                      backdropFilter: 'blur(10px)'
                    }}
                    itemStyle={{ fontWeight: 700 }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  <Line 
                    type="monotone" 
                    dataKey={symbol1} 
                    stroke="#00d2ff" 
                    strokeWidth={4} 
                    dot={false} 
                    activeDot={{ r: 8, strokeWidth: 0 }}
                    animationDuration={2000}
                  />
                  <Line 
                    type="monotone" 
                    dataKey={symbol2} 
                    stroke="#ff0080" 
                    strokeWidth={4} 
                    dot={false}
                    activeDot={{ r: 8, strokeWidth: 0 }}
                    animationDuration={2000}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="analysis-section">
            <div className="analysis-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3><Shield size={24} /> AI Intelligence Breakdown</h3>
              <button 
                onClick={handleDownloadPDF}
                className="battle-btn" 
                style={{ 
                  padding: '8px 15px', 
                  fontSize: '0.8rem', 
                  background: 'rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  height: 'auto',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                <FileDown size={16} />
                EXPORT PDF
              </button>
            </div>
            <div className="analysis-body">
              {battleResult.analysis.map((msg, i) => (
                <div key={i} className="analysis-message">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Battle;
