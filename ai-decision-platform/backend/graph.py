import asyncio
from typing import List, Dict, Any
from agents import data_analyst, macro_analyst, market_research, strategy_advisor, risk_predictor, health_impact

async def run_agents(query: str):
    """Run agents sequentially and yield results for real-time streaming"""
    # Fetch real market data first
    from market_data import market_provider
    market_data = await market_provider.get_all_market_data()
    
    # Send market data first
    yield {"type": "market_data", "data": market_data}
    
    # Data Analyst
    data = await data_analyst(query, market_data)
    data_content = data.content if hasattr(data, 'content') else str(data)
    yield {"type": "message", "content": f"### 📊 Quantitative Data Analyst\n\n{data_content}"}
    
    # Macro Analyst
    macro = await macro_analyst(query, market_data)
    macro_content = macro.content if hasattr(macro, 'content') else str(macro)
    yield {"type": "message", "content": f"### 🌍 Macroeconomic Analyst\n\n{macro_content}"}
    
    # Market Research
    market = await market_research(query, data_content, macro_content, market_data)
    market_content = market.content if hasattr(market, 'content') else str(market)
    yield {"type": "message", "content": f"### 📈 Market Research\n\n{market_content}"}
    
    # Strategy Advisor
    strat = await strategy_advisor(query, data_content, macro_content, market_content, market_data)
    strat_content = strat.content if hasattr(strat, 'content') else str(strat)
    yield {"type": "message", "content": f"### 🚀 Strategy Advisor\n\n{strat_content}"}
    
    # ESG + Health (if ESG query)
    if 'esg' in query.lower():
        from agents import esg_scorer, health_impact
        esg = await esg_scorer(query, market_data)
        esg_content = esg.content if hasattr(esg, 'content') else str(esg)
        yield {"type": "message", "content": f"### 🌱 ESG Compliance Auditor\n\n{esg_content}"}
        
        health = await health_impact(query, esg_content)
        health_content = health.content if hasattr(health, 'content') else str(health)
        yield {"type": "message", "content": f"### ❤️ Public Health Impact\n\n{health_content}"}
    
    # Risk Predictor
    risk = await risk_predictor(query, strat_content, market_data)
    risk_content = risk.content if hasattr(risk, 'content') else str(risk)
    yield {"type": "message", "content": f"### ⚠️ Risk Management\n\n{risk_content}"}
    
    # Final Decision
    from agents import final_verdict
    decision = await final_verdict(query, strat_content, risk_content)
    decision_content = decision.content if hasattr(decision, 'content') else str(decision)
    yield {"type": "message", "content": f"### 🧠 Final Verdict Summary\n\n{decision_content}"}

