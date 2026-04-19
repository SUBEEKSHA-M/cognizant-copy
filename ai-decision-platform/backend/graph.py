import asyncio
from typing import List, Dict, Any
from agents import data_analyst, market_research, strategy_advisor, risk_predictor
from market_data import market_provider



async def run_agents(query: str) -> tuple[List[str], Dict[str, Any]]:
    """Run agents asynchronously with real-time market data"""
    all_messages = []
    
    # Fetch real market data first
    market_data = await market_provider.get_all_market_data()
    
    # Data Analyst
    data = await data_analyst(query, market_data) or "Analyzing data..."
    all_messages.append(f"📊 Data Analyst: {data}")
    
    # Market Research
    market = await market_research(query, data, market_data) or "Researching market..."
    all_messages.append(f"📈 Market Research: {market}")
    
    # Strategy Advisor
    strat = await strategy_advisor(query, data, market, market_data) or "Developing strategy..."
    all_messages.append(f"🚀 Strategy Advisor: {strat}")
    
    # ESG + Health (if ESG query)
    if 'esg' in query.lower():
        from backend import esg_scorer
        esg = await esg_scorer(query, market_data)
        all_messages.append(f"🌱 ESG Scorer: {esg}")
        health = "Low pollution from green investments improves respiratory health."
        all_messages.append(f"❤️ Health Impact: {health}")
    
    # Risk Predictor

    risk = await risk_predictor(query, strat, market_data) or "Assessing risks..."
    all_messages.append(f"⚠️ Risk Predictor: {risk}")
    
    # Final Decision
    decision = f"🧠 Final Decision: Execute '{str(strat)[:50]}...' with ESG {esg_data['overall'] if 'esg_data' in locals() else 'N/A'}/100 mitigating '{str(risk)[:50]}...'."
    all_messages.append(decision)
    
    return all_messages, market_data

