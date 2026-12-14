# Ionixx Backend Developer Technical Challenge

Production-grade Node.js and TypeScript REST API for an automated robo-advisor order splitter.

## Features

- **Order Splitter Endpoint (`POST /api/orders/split`)**: Accepts a model portfolio, total investment amount, order type (`BUY` or `SELL`), partner user ID, and configurable decimal places for share quantities.
- **Stock Pricing Priority**: Defaults stock price to $100 unless a custom market price is provided in the model portfolio.
- **Trading Day Execution**: Automatically schedules execution for valid trading days (Monday through Friday).
- **Historic Orders Endpoint (`GET /api/orders`)**: Retrieves past orders per partner user or globally.
- **Transient In-Memory Storage**: Data does not survive application restart.
- **Performance Instrumentation**: Logs precise response times in milliseconds on every request.
- **Comprehensive Test Suite**: Tested using Jest and Supertest.

## Tech Stack

- **Node.js** & **TypeScript**
- **Express.js** (REST API framework)
- **Jest** & **Supertest** (Testing framework)

## Execution Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Tests**:
   ```bash
   npm test
   ```

3. **Start the Server**:
   ```bash
   npm start
   ```

## Request Examples

### 1. Split Order (POST `/api/orders/split`)

```bash
curl -X POST http://localhost:3000/api/orders/split \
  -H "Content-Type: application/json" \
  -d '{
    "partnerUserId": "partner_user_99",
    "orderType": "BUY",
    "totalAmount": 100,
    "decimalPlaces": 3,
    "modelPortfolio": [
      { "stock": "AAPL", "weightPercentage": 60 },
      { "stock": "TSLA", "weightPercentage": 40, "price": 200 }
    ]
  }'
```

### 2. Get Historic Orders (GET `/api/orders`)

```bash
curl http://localhost:3000/api/orders
```
