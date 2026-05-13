import asyncio
import aiohttp
import json

async def get_stock_price(symbol):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?interval=1d&range=1d"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, headers=headers, timeout=10) as response:
                if response.status == 200:
                    data = await response.json()
                    meta = data['chart']['result'][0]['meta']
                    price = meta['regularMarketPrice']
                    print(f"{symbol}: ${price}")
                    return True
                else:
                    print(f"{symbol}: Failed ({response.status})")
                    return False
    except Exception as e:
        print(f"{symbol}: Error ({e})")
        return False

async def main():
    symbols = ["IBM", "SBIN.NS", "BTC-USD"]
    tasks = [get_stock_price(s) for s in symbols]
    await asyncio.gather(*tasks)

if __name__ == "__main__":
    asyncio.run(main())
