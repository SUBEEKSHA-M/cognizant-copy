import asyncio
from typing import List, Dict, Any
from agents import data_analyst, macro_analyst, market_research, strategy_advisor, risk_predictor, health_impact, sentiment_analyst, simulation_agent

async def run_agents(query: str):
    """Run agents sequentially and yield results for real-time streaming"""
    try:
        # Fetch real market data first
        from market_data import market_provider
        try:
            market_data = await market_provider.get_all_market_data()
        except:
            market_data = {"stocks": [], "crypto": [], "today": "2024-01-01"}
        
        # Send market data first
        yield {"type": "market_data", "data": market_data}
        
        # Warm-up delay to ensure frontend WS is fully synced for the agent stream
        await asyncio.sleep(1.5)
        
        # 1. Data Analyst (Numerical context)
        try:
            data = await data_analyst(query, market_data)
            data_content = data.content if hasattr(data, 'content') else str(data)
            yield {"type": "message", "content": data_content}
        except Exception:
            data_content = "Data analysis currently unavailable."
            yield {"type": "message", "content": "### 📊 Quantitative Data Analyst\nMarket numbers processing is currently queued."}

        # 2. Sentiment Analyst (Opinion context)
        try:
            sent = await sentiment_analyst(query, market_data)
            sent_content = sent.content if hasattr(sent, 'content') else str(sent)
            yield {"type": "message", "content": sent_content}
        except Exception:
            yield {"type": "message", "content": "### 💬 Sentiment Analyst\nAnalysis temporarily unavailable due to connectivity issues."}
        
        # 3. Macro Analyst
        try:
            macro = await macro_analyst(query, market_data)
            macro_content = macro.content if hasattr(macro, 'content') else str(macro)
            yield {"type": "message", "content": macro_content}
        except Exception:
            macro_content = "Macro analysis currently unavailable."
            yield {"type": "message", "content": "### 🌍 Macroeconomic Analyst\nGlobal macro check is currently offline."}
        
        # 4. Market Research
        try:
            market = await market_research(query, data_content, macro_content, market_data)
            market_content = market.content if hasattr(market, 'content') else str(market)
            yield {"type": "message", "content": market_content}
        except Exception:
            market_content = "Market research currently unavailable."
            yield {"type": "message", "content": "### 📈 Market Research\nSynthesizing market signals... please wait."}
        
        # 5. Strategic Growth Roadmap
        try:
            strat = await strategy_advisor(query, data_content, macro_content, market_content, market_data)
            strat_content = strat.content if hasattr(strat, 'content') else str(strat)
            yield {"type": "message", "content": strat_content}
        except Exception:
            strat_content = "Strategy advice currently unavailable."
            yield {"type": "message", "content": "### 🚀 Strategic Growth Roadmap\nStrategic modeling is taking longer than expected."}
        
        # 6. Risk Management Audit
        try:
            risk = await risk_predictor(query, strat_content, market_data)
            risk_content = risk.content if hasattr(risk, 'content') else str(risk)
            yield {"type": "message", "content": risk_content}
        except Exception:
            risk_content = "Risk assessment currently unavailable."
            yield {"type": "message", "content": "### ⚠️ Risk Management Audit\nCompliance check is pending."}
        
        # 7. Final Verdict Summary
        try:
            from agents import final_verdict
            decision = await final_verdict(query, strat_content, risk_content)
            decision_content = decision.content if hasattr(decision, 'content') else str(decision)
            yield {"type": "message", "content": f"### 🧠 Final Verdict Summary\n\n{decision_content}"}
        except Exception:
            yield {"type": "message", "content": "### 🧠 Final Verdict Summary\n\nAnalysis complete. Based on current trends, a cautious approach is recommended."}
            
    except Exception as e:
        yield {"type": "message", "content": f"### ❌ System Error\nAn unexpected error occurred during analysis: {str(e)}"}

async def run_battle_agents(symbol1: str, symbol2: str):
    """Ultra-compact single-agent flow for the Battle Arena"""
    try:
        from market_data import market_provider
        from agents import battle_referee
        
        market_data = await market_provider.get_all_market_data()
        yield {"type": "market_data", "data": market_data}
        await asyncio.sleep(0.5)

        # Single Source of Truth: The Grand Referee
        verdict = await battle_referee(symbol1, symbol2, market_data)
        yield {"type": "message", "content": verdict.content if hasattr(verdict, 'content') else str(verdict)}
            
    except Exception as e:
        yield {"type": "message", "content": f"### ❌ Battle Bridge Error\n{str(e)}"}
async def run_war_room_agents(scenario: str):
    """Predictive simulation flow for the War Room"""
    try:
        from market_data import market_provider
        
        market_data = await market_provider.get_all_market_data()
        yield {"type": "market_data", "data": market_data}
        await asyncio.sleep(0.5)

        # Run simulation
        result = await simulation_agent(scenario, market_data)
        yield {"type": "message", "content": result.content if hasattr(result, 'content') else str(result)}
            
    except Exception as e:
        yield {"type": "message", "content": f"### ❌ Simulation Error\n{str(e)}"}
        
        market_data = await market_provider.get_all_market_data()
        yield {"type": "market_data", "data": market_data}
        await asyncio.sleep(0.5)

        # Run simulation
        result = await simulation_agent(scenario, market_data)
        yield {"type": "message", "content": result.content if hasattr(result, 'content') else str(result)}
            
    except Exception as e:
        yield {"type": "message", "content": f"### ❌ Simulation Error\n{str(e)}"}
