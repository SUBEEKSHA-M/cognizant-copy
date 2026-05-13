import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Activity, BarChart3, ArrowUpRight } from 'lucide-react';

const MarketTrends = ({ token, onLogout }) => {
  const [symbol, setSymbol] = useState('NVDA');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = async () => {
    if (!symbol) return;
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8000/api/market-history/${symbol}?t=${new Date().getTime()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data);
    } catch (error) {
      console.error("Failed to fetch history", error);
      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        if (onLogout) onLogout();
      } else {
        alert("Chart Error: Could not find data for " + symbol);
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateVolatility = () => {
    if (history.length < 2) return 'Low';
    const prices = history.map(d => d.price);
    const max = Math.max(...prices);
    const min = Math.min(...prices);
    const range = (max - min) / min;
    if (range > 0.2) return 'High ⚠️';
    if (range > 0.1) return 'Moderate 📈';
    return 'Stable ✅';
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="battle-container">
      <div className="battle-header" style={{ marginBottom: '40px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%)', padding: '12px', borderRadius: '12px', marginBottom: '15px' }}>
          <TrendingUp color="white" size={32} />
        </div>
        <h2>Trend Intelligence</h2>
        <p>Advanced algorithmic analysis of 30-day market cycles</p>
      </div>

      <div className="battle-inputs" style={{ padding: '30px', borderRadius: '20px', marginBottom: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="input-group" style={{ textAlign: 'center', width: '100%', maxWidth: '400px' }}>
          <label style={{ display: 'block', marginBottom: '15px', color: '#888', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '2px', fontWeight: 'bold' }}>Target Asset</label>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', width: '100%' }}>
            <input 
              type="text" 
              value={symbol} 
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="e.g. NVDA, AAPL"
              style={{ padding: '15px 20px', width: '200px', fontSize: '1.1rem', fontWeight: 'bold', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
            <button className="battle-btn" onClick={fetchHistory} disabled={loading} style={{ padding: '0 25px', height: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} />
              {loading ? 'ANALYZING...' : 'FETCH TRENDS'}
            </button>
          </div>
        </div>
      </div>

      <div className="chart-section" style={{ padding: '40px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.01)', borderRadius: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BarChart3 size={22} color="#60a5fa" />
            {symbol} Momentum Track
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4caf50', fontSize: '0.9rem', fontWeight: 'bold' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4caf50', animation: 'pulse 2s infinite' }} />
            LIVE ANALYSIS ACTIVE
          </div>
        </div>
        
        <div style={{ height: '400px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#555" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
              <YAxis stroke="#555" domain={['auto', 'auto']} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dx={-10} tickFormatter={(val) => `$${val}`} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(20,20,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)', boxShadow: '0 10px 20px rgba(0,0,0,0.4)' }}
                itemStyle={{ color: '#fff', fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="price" stroke="#60a5fa" strokeWidth={4} fill="url(#trendGradient)" animationDuration={2000} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)', 
        gap: '20px', 
        marginTop: '40px' 
      }}>
        <div className="stat-card" style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          border: '1px solid rgba(255, 255, 255, 0.05)', 
          padding: '25px', 
          borderRadius: '20px', 
          textAlign: 'center',
          transition: 'all 0.3s ease',
          backdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
            <TrendingUp size={80} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#888', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1.5px', marginBottom: '12px', fontWeight: 'bold' }}>
            <ArrowUpRight size={14} color="#4caf50" />
            30-Day Peak
          </label>
          <div className="value" style={{ fontSize: '1.8rem', fontWeight: '900', color: '#4caf50', letterSpacing: '-1px' }}>
            ${history.length > 0 ? Math.max(...history.map(d => d.price)).toLocaleString() : '---'}
          </div>
          <div style={{ fontSize: '0.7rem', color: '#555', marginTop: '5px' }}>Highest realized price point</div>
        </div>

        <div className="stat-card" style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          border: '1px solid rgba(255, 255, 255, 0.05)', 
          padding: '25px', 
          borderRadius: '20px', 
          textAlign: 'center',
          transition: 'all 0.3s ease',
          backdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
            <Activity size={80} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#888', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1.5px', marginBottom: '12px', fontWeight: 'bold' }}>
            <Activity size={14} color="#f44336" />
            30-Day Trough
          </label>
          <div className="value" style={{ fontSize: '1.8rem', fontWeight: '900', color: '#f44336', letterSpacing: '-1px' }}>
            ${history.length > 0 ? Math.min(...history.map(d => d.price)).toLocaleString() : '---'}
          </div>
          <div style={{ fontSize: '0.7rem', color: '#555', marginTop: '5px' }}>Lowest realized price point</div>
        </div>

        <div className="stat-card" style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          border: '1px solid rgba(255, 255, 255, 0.05)', 
          padding: '25px', 
          borderRadius: '20px', 
          textAlign: 'center',
          transition: 'all 0.3s ease',
          backdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
            <BarChart3 size={80} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#888', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1.5px', marginBottom: '12px', fontWeight: 'bold' }}>
            <BarChart3 size={14} color="#60a5fa" />
            Market Risk
          </label>
          <div className="value" style={{ fontSize: '1.6rem', fontWeight: '900', color: '#60a5fa', letterSpacing: '-0.5px' }}>
            {calculateVolatility()}
          </div>
          <div style={{ fontSize: '0.7rem', color: '#555', marginTop: '5px' }}>Algorithmic volatility score</div>
        </div>
      </div>
    </div>
  );
};

export default MarketTrends;
