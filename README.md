# Kraken API Implementation Documentation

## Overview
This project implements a Node.js-based API wrapper for Kraken's Futures trading API using the Hono framework. It provides endpoints for placing trades and retrieving account balances, with authentication handled via Kraken's API keys.

## Spot Trading Demo API Limitation
As per Kraken's official documentation, they do not provide a dedicated demo/sandbox environment for spot trading. The spot API offers a beta sandbox at `https://beta-sandbox.kraken.com/`, but it is limited and not equivalent to the full demo environment available for futures. Therefore, only futures trading has been implemented in this project, utilizing the demo environment at `https://demo-futures.kraken.com/`.

## Docs Followed
- [Kraken Futures REST API Documentation](https://docs.kraken.com/rest/#tag/Futures-API)
- [Kraken API Authentication Guide](https://docs.kraken.com/rest/#section/Authentication)
- [Kraken Futures Demo Environment](https://demo-futures.kraken.com/)

## End Points

### 1. POST /api/kraken/trade
Places a new order on the Kraken Futures market.

**Request JSON:**
```json
{
  "symbol": "string",     // e.g., "PI_XBTUSD"
  "orderType": "string",  // e.g., "lmt" (limit) or "mkt" (market)
  "action": "string",     // "buy" or "sell"
  "size": "number"        // order size
}
```

**Response JSON:**
```json
{
  "response": {
    // Kraken API response object containing order details
    "result": "success",
    "order_id": "string",
    // ... other Kraken response fields
  }
}
```

### 2. GET /api/kraken/balance
Retrieves account balance and positions information.

**Request:** No body required (GET request)

**Response JSON:**
```json
{
  "message": "Positions",
  "data": {
    // Kraken API response containing account information
    "accounts": {
      // account details including balances
    }
    // ... other account data
  }
}
```

## Environment Variable Names
- `KRAKEN_PUBLIC`: Your Kraken API public key
- `KRAKEN_PRIVATE`: Your Kraken API private key

## Live vs Demo Account
- **Demo Account**: Uses `https://demo-futures.kraken.com` as the base URL. This environment allows testing with virtual funds and does not affect real trading accounts.
- **Live Account**: Would use `https://futures.kraken.com` as the base URL. This environment executes real trades with actual funds. **Note:** The current implementation is configured for demo only. To switch to live, update the `environment` parameter in API calls from `"https://demo-futures.kraken.com"` to `"https://futures.kraken.com"`. Ensure you have sufficient funds and understand the risks before using live trading.