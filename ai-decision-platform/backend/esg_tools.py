def get_esg_score(symbol):
    """Get ESG score (mock)."""
    mock_scores = {
        'TSLA': {'E': 65, 'S': 72, 'G': 80, 'overall': 72, 'health_risk': 'low'},
        'AAPL': {'E': 75, 'S': 85, 'G': 90, 'overall': 83, 'health_risk': 'low'},
        'XOM': {'E': 40, 'S': 55, 'G': 60, 'overall': 52, 'health_risk': 'high'}
    }
    return mock_scores.get(symbol.upper(), {'E': 50, 'S': 50, 'G': 50, 'overall': 50, 'health_risk': 'medium'})

def get_portfolio_esg(portfolio):
    """Average ESG for portfolio."""
    total = 0
    for sym in portfolio:
        total += get_esg_score(sym)['overall']
    return total / len(portfolio)

def suggest_rebalance(portfolio, target_esg=70):
    """Suggest rebalance to target ESG."""
    current = get_portfolio_esg(portfolio)
    if current > target_esg:
        return "Sell high-ESG, buy low-impact renewables."
    else:
        return "Buy TSLA/AAPL, sell fossil fuels (XOM) for ESG/health boost."

