import axios from 'axios';

// Calculate RSI (Relative Strength Index) - Wilder's Method (Professional Standard)
const calculateRSI = (prices, period = 14) => {
  if (prices.length < period + 1) return null;

  // Calculate price changes
  const changes = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }

  // Separate gains and losses
  const gains = changes.map(change => change > 0 ? change : 0);
  const losses = changes.map(change => change < 0 ? Math.abs(change) : 0);

  // Calculate initial averages (first period)
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  // Apply Wilder's smoothing for remaining periods
  for (let i = period; i < changes.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
  }

  // Calculate RSI
  if (avgLoss === 0) {
    return avgGain === 0 ? 50 : 100;
  }

  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  return rsi;
};

// Calculate MACD (Moving Average Convergence Divergence)
const calculateMACD = (prices, shortPeriod = 12, longPeriod = 26, signalPeriod = 9) => {
  if (prices.length < longPeriod) return null;

  const ema12 = calculateEMA(prices, shortPeriod);
  const ema26 = calculateEMA(prices, longPeriod);
  const macdLine = ema12 - ema26;

  const macdValues = [];
  for (let i = 0; i < prices.length - longPeriod + 1; i++) {
    const shortEma = calculateEMA(prices.slice(i, i + shortPeriod), shortPeriod);
    const longEma = calculateEMA(prices.slice(i, i + longPeriod), longPeriod);
    macdValues.push(shortEma - longEma);
  }

  const signalLine = calculateEMA(macdValues, signalPeriod);
  const histogram = macdLine - signalLine;

  return {
    value: macdLine,
    signal: signalLine,
    histogram,
  };
};

// Calculate EMA (Exponential Moving Average)
const calculateEMA = (prices, period) => {
  if (prices.length < period) return null;

  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((a, b) => a + b) / period;

  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * multiplier + ema * (1 - multiplier);
  }

  return ema;
};

// Fetch sentiment from Hugging Face finBERT API
const fetchSentiment = async (ticker) => {
  try {
    const query = `The stock ${ticker} is showing`;
    const response = await axios.post(
      'https://api-inference.huggingface.co/models/ProsusAI/finBERT',
      { inputs: query },
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        },
      }
    );

    if (response.data && response.data[0]) {
      const result = response.data[0];
      const sentiment = result.reduce((max, curr) =>
        curr.score > max.score ? curr : max
      );
      return {
        score: sentiment.score,
        label: sentiment.label,
      };
    }
    return null;
  } catch (error) {
    // Fallback: return neutral sentiment
    return {
      score: 0.5,
      label: 'neutral',
    };
  }
};

export { calculateRSI, calculateMACD, calculateEMA, fetchSentiment };
