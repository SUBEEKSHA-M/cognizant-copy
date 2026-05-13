import React from 'react';
import './Home.css';

const Home = () => {
  const agents = [
    { icon: '📊', title: 'Quantitative Data Analyst', desc: 'Performs deep-level numerical crunching, volume analysis, and statistical price modeling.' },
    { icon: '💬', title: 'Sentiment Analyst', desc: 'Scans news, social signals, and retail flow to gauge the emotional pulse of the market.' },
    { icon: '🌍', title: 'Macroeconomic Analyst', desc: 'Monitors global inflation, interest rates, and geopolitical shifts impacting asset stability.' },
    { icon: '📈', title: 'Market Research', desc: 'Maps technical indicators, RSI heatmaps, and 30-day historical cycles.' },
    { icon: '🚀', title: 'Strategic Growth Roadmap', desc: 'Generates 12-week execution plans to transform insights into revenue growth.' },
    { icon: '⚠️', title: 'Risk Management Audit', desc: 'Identifies high-impact threats and provides specific mitigation strategies for every decision.' },
    { icon: '🧠', title: 'Final Verdict Summary', desc: 'The core reasoning engine that provides the definitive binary GO or NO-GO decision.' },
    { icon: '⚔️', title: 'Battle Arena', desc: 'Real-time competitive intelligence comparing assets head-to-head for dominance.' },
    { icon: '🛡️', title: 'War Room', desc: 'A defensive command center for stress-testing portfolios against black-swan events.' }
  ];

  return (
    <div className="home-container">
      <section className="hero">
        <h1>Welcome to <span className="highlight">Axiom Hub</span></h1>
        <p className="subtitle">
          The world's first multi-agent decision intelligence platform. We don't just provide data; 
          we provide strategic certainty by orchestrating 9 specialized AI agents to analyze your business queries.
        </p>
      </section>

      <section className="purpose">
        <div className="section-header">
          <h2>Core Mission</h2>
          <div className="line"></div>
        </div>
        <p>
          Our purpose is to eliminate "Analysis Paralysis." By using a swarm of specialized agents, 
          we cross-verify every signal. If the Sentiment Agent is bullish but the Risk Agent flags 
          inflation, we find the truth in the middle. Axiom Hub turns complex market noise 
          into clean, actionable strategic verdicts.
        </p>
      </section>

      <section className="agents-grid">
        <div className="section-header">
          <h2>The 9 Intelligence Sights</h2>
          <div className="line"></div>
        </div>
        <div className="grid">
          {agents.map((agent, index) => (
            <div key={index} className="agent-card">
              <div className="agent-icon">{agent.icon}</div>
              <h3>{agent.title}</h3>
              <p>{agent.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
