import os
from dotenv import load_dotenv
load_dotenv()

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate
import sys
sys.path.append('backend')
from esg_tools import get_esg_score, suggest_rebalance, get_portfolio_esg

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

def parse_symbol(query):
    symbols = ['TSLA', 'AAPL', 'GOOGL', 'NVDA', 'XOM']
    for sym in symbols:
        if sym.lower() in query.lower():
            return sym
    return 'AAPL'  # default

async def data_analyst(query, market_data):
    prompt = ChatPromptTemplate.from_template("""
Analyze this query with market data:
Query: {query}
Market: {market}
Give data insights only.
""")
    chain = prompt | llm
    return await chain.ainvoke({"query": query, "market": market_data})

async def market_research(query, data_analysis, market_data):
    prompt = ChatPromptTemplate.from_template("""
Based on data analysis: {data}
Query: {query}
Market: {market}
Market research findings.
""")
    chain = prompt | llm
    return await chain.ainvoke({"data": data_analysis, "query": query, "market": market_data})

async def strategy_advisor(query, data, market_research, market_data):
    prompt = ChatPromptTemplate.from_template("""
Query: {query}
Data: {data}
Research: {research}
Market: {market}
Investment strategy recommendation.
""")
    chain = prompt | llm
    return await chain.ainvoke({"query": query, "data": data, "research": market_research, "market": market_data})

async def risk_predictor(query, strategy, market_data):
    prompt = ChatPromptTemplate.from_template("""
Strategy: {strategy}
Query: {query}
Market: {market}
Key risks and mitigation.
""")
    chain = prompt | llm
    return await chain.ainvoke({"strategy": strategy, "query": query, "market": market_data})

# New ESG agents
async def esg_scorer(query, market_data):
    symbol = parse_symbol(query)
    esg_data = get_esg_score(symbol)
    portfolio_esg = get_portfolio_esg(['TSLA', symbol])
    prompt = ChatPromptTemplate.from_template("""
Symbol: {symbol}
ESG: {esg}
Portfolio: {portfolio}
Query: {query}
ESG analysis + health impact.
""")
    chain = prompt | llm
    return await chain.ainvoke({"symbol": symbol, "esg": esg_data, "portfolio": portfolio_esg, "query": query})

async def health_impact(query, esg_analysis):
    prompt = ChatPromptTemplate.from_template("""
ESG Analysis: {esg}
Query: {query}
Translate ESG scores to health/sustainability impact.
Low E = low pollution/health risk.
""")
    chain = prompt | llm
    return await chain.ainvoke({"esg": esg_analysis, "query": query})

