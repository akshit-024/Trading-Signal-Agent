# Trading Signal Agent 🚀

**An AI-Powered Algorithmic Trading Signal Agent using GPT-4, LangChain, and Technical Analysis**

## Overview

The Trading Signal Agent is a cutting-edge AI-driven platform that leverages **GPT-4 via LangChain** to generate intelligent buy/sell/hold signals with **confidence scores and explanations**. Unlike legacy rule-based models, this agent reasons like a quantitative trader, combining:

- 📊 **Technical Indicators**: RSI (Relative Strength Index) and MACD (Moving Average Convergence Divergence)
- 🎯 **Sentiment Analysis**: Hugging Face finBERT for news sentiment scoring
- 🤖 **AI Reasoning**: GPT-4 LLM orchestration for dynamic signal generation
- 📈 **Backtesting**: Real-time Sharpe ratio, P&L, win rate, and max drawdown calculations
- 💾 **Persistence**: MongoDB for signal history and user sessions

## Project Structure

```
Trading Signal Agent/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── models/         # MongoDB schemas (User, Signal)
│   │   ├── routes/         # API endpoints (auth, signals)
│   │   ├── services/       # Business logic (signal generation, backtesting)
│   │   ├── middleware/     # JWT authentication
│   │   ├── utils/          # Technical indicators (RSI, MACD)
│   │   ├── config/         # Database connection
│   │   └── server.js       # Express app entry
│   └── package.json
├── frontend/                # React Vite + TypeScript
│   ├── src/
│   │   ├── components/     # React components (Login, Signup, Dashboard)
│   │   ├── context/        # Auth context (JWT token management)
│   │   ├── services/       # API client
│   │   ├── types/          # TypeScript interfaces
│   │   ├── App.tsx         # Root component
│   │   ├── main.tsx        # Entry point
│   │   └── index.css       # Tailwind CSS
│   ├── vite.config.ts
│   └── package.json
├── package.json            # Root package (concurrently for dev)
├── .env.example            # Environment variables template
└── README.md              # This file
```

## Tech Stack

### Backend
- **Runtime**: Node.js (ES modules)
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JWT + bcrypt
- **AI**: LangChain + OpenAI GPT-4
- **Data Fetching**: Axios + Yahoo Finance API
- **Technical Analysis**: Custom JS implementations (RSI, MACD)
- **Sentiment**: Hugging Face finBERT API

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Styling**: Tailwind CSS
- **Form Handling**: React Hook Form
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Context API
- **HTTP Client**: Axios

## Prerequisites

- **Node.js** v18+ with npm
- **MongoDB Atlas** account (or local MongoDB)
- **OpenAI API Key** (GPT-4 access)
- **Hugging Face API Token** (for finBERT sentiment)

## Installation & Setup

### 1. Clone and Navigate
```bash
cd "Trading Signal Agent"
```

### 2. Create Environment File
Copy `.env.example` to `.env` and fill in your credentials:

```bash
# MongoDB connection string (MongoDB Atlas recommended)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/trading-signals

# JWT secret for token signing (generate a strong random string)
JWT_SECRET=your_super_secret_jwt_key_min_32_chars

# OpenAI API key for GPT-4
OPENAI_API_KEY=sk-your_api_key_here

# Hugging Face token for finBERT sentiment
HUGGINGFACE_API_KEY=hf_your_token_here

# Frontend API URL
VITE_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies
```bash
npm run install-all
```

This command:
- Installs root dependencies (concurrently)
- Installs backend dependencies
- Installs frontend dependencies

## Development

### Start Development Servers
```bash
npm run dev
```

This starts both backend and frontend concurrently:
- **Backend**: `http://localhost:5000` (API on `/api/...`)
- **Frontend**: `http://localhost:5173` (Vite dev server)

### Build for Production
```bash
npm run build
```

Builds both frontend and backend for production.

## API Endpoints

### Authentication
- **POST** `/api/auth/signup` - Create new account
- **POST** `/api/auth/login` - Login with email/password

### Signals
- **POST** `/api/signals/generate-signal` - Generate AI signal
  - Body: `{ ticker: "AAPL", timeframe: "1d" }`
  - Returns: Signal with confidence, explanation, metrics
- **GET** `/api/signals/history/:userId` - Get user's signal history (limit=10)

### Health
- **GET** `/api/health` - Server status check

## Core Features

### 1. Signal Generation Flow

```
User Input (Ticker, Timeframe)
       ↓
Fetch Price Data (Yahoo Finance)
       ↓
Compute Technical Indicators
  ├─ RSI (14-period)
  └─ MACD (12, 26, 9)
       ↓
Fetch Sentiment Score (finBERT)
       ↓
LangChain Prompt to GPT-4
  (Pass RSI, MACD, sentiment as context)
       ↓
LLM Reasons & Returns JSON
  { signal: "buy|sell|hold", confidence: 0-100, explanation: "..." }
       ↓
Backtest Signal on Historical Data
  (Calculate Sharpe, Returns, Win Rate, Max Drawdown)
       ↓
Save to MongoDB + Return to User
```

### 2. Technical Indicators

#### RSI (Relative Strength Index)
- **Period**: 14 candles
- **Interpretation**: 
  - < 30: Oversold (bullish)
  - 30-70: Neutral
  - > 70: Overbought (bearish)

#### MACD (Moving Average Convergence Divergence)
- **Components**: MACD line, Signal line, Histogram
- **Signal**: Crossovers indicate momentum shifts

### 3. Backtesting Metrics

- **Sharpe Ratio**: Risk-adjusted return (annualized, 252 trading days)
- **Total Return**: Percent gain/loss over period
- **Win Rate**: % of trades with positive returns
- **Max Drawdown**: Largest peak-to-trough decline

### 4. AI Reasoning (LangChain)

The LLM prompt is structured to:
1. Provide market context (RSI, MACD, sentiment)
2. Request quant-style analysis
3. Enforce JSON output format
4. Extract confidence scores (0-100)

Example prompt structure:
```
You are an expert quantitative trading analyst...
Given RSI={rsi}, MACD={macd}, sentiment={sent}...
Provide JSON: {signal, confidence, explanation}
```

## Authentication Flow

1. **Signup**: Email + password → bcrypt hash → JWT token
2. **Login**: Email + password → verify hash → JWT token
3. **Protected Routes**: Include `Authorization: Bearer {token}` header
4. **Token Expiry**: 7 days (configurable)

## Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  passwordHash: String,
  firstName: String,
  lastName: String,
  preferences: {
    defaultTimeframe: "1d|4h|1h|15m|5m",
    riskTolerance: "low|medium|high"
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Signal Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  ticker: String,
  signal: "buy|sell|hold",
  confidence: Number (0-100),
  explanation: String,
  technicalIndicators: {
    rsi: Number,
    macd: { value, signal, histogram },
    sentiment: { score, label }
  },
  backtestMetrics: {
    sharpeRatio: Number,
    totalReturn: Number,
    winRate: Number,
    maxDrawdown: Number
  },
  priceData: { current, change, changePercent },
  timeframe: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Deployment

### Frontend (Vercel)

1. Push to GitHub
2. Connect repo to Vercel
3. Set environment variables:
   - `VITE_API_URL=https://your-backend-domain.com/api`
4. Deploy (automatic on push)

### Backend (Render)

1. Connect GitHub repo
2. Choose Node environment
3. Set environment variables (same as `.env`)
4. Deploy

#### Backend Startup Script (Render)
```bash
npm install && npm start
```

### MongoDB Atlas

1. Create cluster on [mongodb.com/cloud](https://mongodb.com/cloud)
2. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`
3. Add to `.env` as `MONGODB_URI`
4. Add IP whitelist (allow 0.0.0.0 for development)

## Testing

### Manual Testing
1. Sign up with email/password
2. Enter stock ticker (e.g., AAPL)
3. Select timeframe
4. Click "Generate Signal"
5. View AI-generated signal with confidence score
6. Check backtest metrics and historical signals

### Example Flow
```
User: AAPL, 1d
RSI: 45 (neutral)
MACD: Bullish crossover
Sentiment: Positive
↓
GPT-4 → "BUY signal, 78% confidence, momentum building"
↓
Backtest: Sharpe=1.2, Win Rate=62%
```

## Common Issues & Solutions

### Issue: MONGODB_URI connection fails
**Solution**: Check MongoDB Atlas IP whitelist, ensure connection string has username:password

### Issue: OpenAI API errors
**Solution**: Verify API key is valid, check rate limits, ensure GPT-4 model access

### Issue: Vite proxy not working
**Solution**: Backend must be running on 5000, check CORS is enabled

### Issue: Frontend shows 401 Unauthorized
**Solution**: Token may have expired (7 days), clear localStorage and re-login

## Performance Optimization

- **Frontend**: Code splitting via Vite, lazy-loaded routes
- **Backend**: Async/await for non-blocking I/O, connection pooling (MongoDB)
- **Caching**: Cache sentiment scores if API limits are hit
- **Rate Limiting**: Implement per-user signal generation limits

## Security Best Practices

✅ **Implemented**:
- Bcrypt password hashing (10 rounds)
- JWT token verification on all protected routes
- CORS enabled for frontend domain
- Environment variables (no secrets in code)

⚠️ **Recommended for Production**:
- HTTPS/TLS for all traffic
- Rate limiting on API endpoints
- Input validation on all routes
- SQL/NoSQL injection prevention
- Add helmet.js for HTTP headers
- Implement refresh tokens

## Contributing

This is a demo/proof-of-concept. To extend:

1. Add more technical indicators (Bollinger Bands, Stochastic)
2. Integrate real news API (NewsAPI, StockTwits)
3. Add portfolio tracking and PnL calculation
4. Implement strategy backtesting over longer periods
5. Add WebSocket for real-time price updates

## Roadmap

- [ ] Portfolio management (track open positions)
- [ ] Advanced backtesting engine (walk-forward, Monte Carlo)
- [ ] Real-time notifications (email/SMS)
- [ ] Custom indicator builder
- [ ] Multi-timeframe analysis
- [ ] Options strategy recommendations
- [ ] Risk metrics per position

## License

MIT License - feel free to use for learning and commercial projects.

## Support

For questions:
- Check GitHub issues
- Review backend logs: `npm run dev` in `/backend`
- Verify environment variables are set
- Ensure all APIs (OpenAI, Hugging Face, MongoDB) are accessible

---

**Built with ❤️ for Quant Traders using AI | GPT-4 + LangChain + React + Node.js**
