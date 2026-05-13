#!/usr/bin/env python3
"""
Quick test script to verify market data integration
Run this before starting the full application
"""

import asyncio
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from backend.market_data import market_provider
from backend.agents import data_analyst, market_research, strategy_advisor, risk_predictor
from backend.graph import run_agents

async def test_market_data():
    """Test market data provider"""
    print("=" * 60)
    print("Testing Market Data Provider")
    print("=" * 60)
    
    try:
        data = await market_provider.get_all_market_data()
        
        print("\nMarket Data Fetched Successfully!")
        print(f"\nStocks ({len(data.get('stocks', []))})")
        for stock in data.get('stocks', []):
            print(f"   {stock['symbol']}: ${stock['price']:.2f} ({stock['change_percent']})")
        
        print(f"\nCryptocurrencies ({len(data.get('crypto', []))})")
        for crypto in data.get('crypto', []):
            print(f"   {crypto['symbol']}: ${crypto['price']:,.2f} ({crypto['change_24h']:+.2f}%)")
        
        print(f"\nIndices ({len(data.get('indices', []))})")
        for idx in data.get('indices', []):
            print(f"   {idx['symbol']}: ${idx['price']:.2f} ({idx['change_percent']})")
        
        print(f"\nUpdated: {data['timestamp']}")
        return True
    except Exception as e:
        print(f"\nMarket Data Error: {e}")
        print("   (This may be normal if APIs are temporarily unavailable)")
        return False

async def test_agents_with_market_data():
    """Test agents with market data"""
    print("\n" + "=" * 60)
    print("Testing Agents with Market Data")
    print("=" * 60)
    
    try:
        market_data = await market_provider.get_all_market_data()
        
        query = "How to increase sales 20%?"
        print(f"\nQuery: {query}")
        
        print("\nRunning agents...\n")
        
        data = await data_analyst(query, market_data)
        print(f"Data Analyst:\n   {data.content if hasattr(data, 'content') else data}\n")
        
        macro = await macro_analyst(query, market_data)
        print(f"Macro Analyst:\n   {macro.content if hasattr(macro, 'content') else macro}\n")
        
        market = await market_research(query, data.content if hasattr(data, 'content') else data, 
                                      macro.content if hasattr(macro, 'content') else macro, 
                                      market_data)
        print(f"Market Research:\n   {market.content if hasattr(market, 'content') else market}\n")
        
        strat = await strategy_advisor(query, data.content if hasattr(data, 'content') else data,
                                      macro.content if hasattr(macro, 'content') else macro,
                                      market.content if hasattr(market, 'content') else market, 
                                      market_data)
        print(f"Strategy Advisor:\n   {strat.content if hasattr(strat, 'content') else strat}\n")
        
        risk = await risk_predictor(query, strat.content if hasattr(strat, 'content') else strat, market_data)
        print(f"Risk Predictor:\n   {risk.content if hasattr(risk, 'content') else risk}\n")
        
        print("All agents executed successfully!")
        return True
    except Exception as e:
        print(f"Agent Error: {e}")
        import traceback
        traceback.print_exc()
        return False

async def test_agents_flow():
    """Test full agent flow via generator"""
    print("\n" + "=" * 60)
    print("Testing Full Agent Flow (Generator)")
    print("=" * 60)
    
    try:
        query = "What about cost reduction?"
        print(f"\nQuery: {query}")
        
        print("\nRunning agents flow...\n")
        async for message in run_agents(query):
            if message["type"] == "message":
                print(f"  Received: {message['content'][:100]}...\n")
        
        print("Agent flow works!")
        return True
    except Exception as e:
        print(f"Flow Error: {e}")
        import traceback
        traceback.print_exc()
        return False

async def main():
    print("\n")
    print("+" + "=" * 58 + "+")
    print("|" + " " * 15 + "AI DECISION PLATFORM TEST SUITE" + " " * 13 + "|")
    print("+" + "=" * 58 + "+")
    
    results = {}
    
    # Test 1: Market Data
    results['market_data'] = await test_market_data()
    
    # Test 2: Agents with Market Data
    results['agents_async'] = await test_agents_with_market_data()
    
    # Test 3: Agent Flow
    results['agents_flow'] = await test_agents_flow()
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    for test_name, passed in results.items():
        status = "PASSED" if passed else "FAILED"
        print(f"{test_name.replace('_', ' ').title()}: {status}")
    
    all_passed = all(results.values())
    
    print("\n" + "=" * 60)
    if all_passed:
        print("ALL TESTS PASSED! Ready to start the application.")
        print("\nNext steps:")
        print("1. Backend:  python backend/main.py")
        print("2. Frontend: npm run dev (in frontend/)")
        print("3. Visit:    http://localhost:3000")
    else:
        print("SOME TESTS FAILED - Check errors above")
        print("Note: API failures may be temporary. Check internet connection.")
    print("=" * 60 + "\n")
    
    return all_passed

if __name__ == "__main__":
    try:
        success = asyncio.run(main())
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\nTest interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\nUnexpected error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
