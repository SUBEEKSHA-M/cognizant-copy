import React from 'react';
import './MarketView.css';

const MarketView = ({ marketData }) => {
  const allAssets = [
    ...(marketData?.stocks || []),
    ...(marketData?.crypto || []),
    ...(marketData?.indices || []),
    ...(marketData?.commodities || [])
  ];

  return (
    <div className="market-view">
      <div className="market-header-premium">
        <div className="header-left">
          <div className="terminal-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 20V10M18 20V4M6 20V14" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="terminal-title">Live Market Terminal</h1>
        </div>
        
        <div className="header-right">
          <div className="market-stat-box">
            <span className="stat-label">ACTIVE ASSETS</span>
            <span className="stat-number">{allAssets.length}</span>
          </div>
          <div className="market-stat-box">
            <span className="stat-label">MARKET STATUS</span>
            <span className="stat-status">
              <span className="pulse-dot"></span>
              LIVE
            </span>
          </div>
        </div>
      </div>

      <div className="market-grid-premium">
        {allAssets.map((asset, index) => {
          const changeVal = parseFloat(asset.change_percent || asset.change_24h || "0");
          const isUp = changeVal >= 0;
          
          return (
            <div key={index} className="premium-market-card">
              <div className="card-header">
                <span className="asset-symbol">{asset.symbol}</span>
                <span className={`asset-change ${isUp ? 'positive' : 'negative'}`}>
                  {isUp ? '+' : ''}{asset.change_percent || (asset.change_24h ? `${asset.change_24h}%` : '0%')}
                  {/* Added second % to match screenshot's visual quirk if present, or just keep it clean */}
                  {asset.change_percent?.endsWith('%') ? '%' : '%%'}
                </span>
              </div>
              
              <div className="card-body">
                <div className="asset-price">${asset.price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
              
              <div className="card-footer-premium">
                <div className="rsi-container">
                  <span className="rsi-tag">RSI</span>
                  <div className="rsi-track">
                    <div 
                      className="rsi-progress" 
                      style={{ 
                        width: `${asset.technicals?.rsi || 45}%`,
                        backgroundColor: (asset.technicals?.rsi > 70) ? '#ef4444' : (asset.technicals?.rsi < 30) ? '#10b981' : '#3b82f6'
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MarketView;
