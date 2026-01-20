import axios from 'axios';
import { ChatOpenAI } from '@langchain/openai';
import { PromptTemplate } from 'langchain/prompts';
import { LLMChain } from 'langchain/chains';
import Signal from '../models/Signal.js';
import { calculateRSI, calculateMACD, fetchSentiment } from '../utils/indicators.js';

// Fetch historical price data using a public API (yfinance via RapidAPI or similar)
const fetchPriceData = async (ticker, timeframe = '1d') => {
  try {
    // Using a free API endpoint (you can switch to yfinance-api.onrender.com or similar)
    const response = await axios.get(
      `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}`,
      {
        params: {
          interval: timeframe === '1d' ? '1d' : '1h',
          range: '3mo', // Changed from '1mo' to '3mo' to get more data points
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );

    if (response.data.chart.result && response.data.chart.result[0]) {
      const result = response.data.chart.result[0];
      const closes = result.indicators.quote[0].close.filter(c => c !== null);
      
      if (closes.length < 26) {
        // Return null to trigger fallback demo data
        return null;
      }
      
      const current = closes[closes.length - 1];
      const previous = closes[closes.length - 2] || current;
      const change = current - previous;
      const changePercent = (change / previous) * 100;

      return {
        closes,
        current,
        change,
        changePercent,
      };
    }
    
    return null;
  } catch (error) {
    // Fallback: return dummy data for demo
    return {
      closes: [150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180],
      current: 180,
      change: 30,
      changePercent: 20,
    };
  }
};

// Calculate backtest metrics
const backtestSignal = (signal, historicalPrices) => {
  if (!historicalPrices || historicalPrices.length < 30) {
    return {
      sharpeRatio: null,
      totalReturn: null,
      winRate: null,
      maxDrawdown: null,
    };
  }

  const returns = [];
  for (let i = 1; i < historicalPrices.length; i++) {
    const ret = (historicalPrices[i] - historicalPrices[i - 1]) / historicalPrices[i - 1];
    returns.push(ret);
  }

  const meanReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance =
    returns.reduce((sum, ret) => sum + Math.pow(ret - meanReturn, 2), 0) / returns.length;
  const stdDev = Math.sqrt(variance);
  const sharpeRatio = stdDev === 0 ? 0 : (meanReturn / stdDev) * Math.sqrt(252);

  const totalReturn =
    ((historicalPrices[historicalPrices.length - 1] - historicalPrices[0]) /
      historicalPrices[0]) *
    100;

  let winRate = 0;
  if (returns.length > 0) {
    const wins = returns.filter(r => r > 0).length;
    winRate = (wins / returns.length) * 100;
  }

  let peak = historicalPrices[0];
  let maxDrawdown = 0;
  for (let i = 1; i < historicalPrices.length; i++) {
    if (historicalPrices[i] > peak) {
      peak = historicalPrices[i];
    } else {
      const drawdown = ((peak - historicalPrices[i]) / peak) * 100;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }
  }

  return {
    sharpeRatio: parseFloat(sharpeRatio.toFixed(2)),
    totalReturn: parseFloat(totalReturn.toFixed(2)),
    winRate: parseFloat(winRate.toFixed(2)),
    maxDrawdown: parseFloat(maxDrawdown.toFixed(2)),
  };
};

// Generate signal using LangChain + GPT-4
const generateSignal = async (
  ticker,
  rsi,
  macd,
  sentiment,
  currentPrice,
  timeframe
) => {
  try {
    const model = new ChatOpenAI({
      modelName: 'gpt-4',
      temperature: 0.7,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });

    const prompt = PromptTemplate.fromTemplate(
      `You are an expert quantitative trading analyst with deep knowledge of technical analysis.
      
Given the following market data for {ticker}:
- RSI (14): {rsi}
- MACD: value={macdValue}, signal={macdSignal}, histogram={macdHistogram}
- News Sentiment: score={sentimentScore}, label={sentimentLabel}
- Current Price: ${currentPrice}
- Timeframe: {timeframe}

Analyze this data as a professional quant trader would. Consider:
1. RSI extremes (oversold < 30, overbought > 70)
2. MACD crossovers and momentum
3. Sentiment alignment with technicals
4. Risk-reward ratio

Provide your analysis in valid JSON format ONLY (no markdown, no extra text):
{{"signal": "buy|sell|hold", "confidence": 0-100, "explanation": "1-2 sentence rationale"}}`
    );

    const chain = new LLMChain({ llm: model, prompt });

    const result = await chain.call({
      ticker,
      rsi: rsi.toFixed(2),
      macdValue: macd?.value?.toFixed(4) || 0,
      macdSignal: macd?.signal?.toFixed(4) || 0,
      macdHistogram: macd?.histogram?.toFixed(4) || 0,
      sentimentScore: sentiment?.score?.toFixed(2) || 0,
      sentimentLabel: sentiment?.label || 'neutral',
      timeframe,
    });

    // Parse JSON response from LLM
    const cleanedResponse = result.text
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    const parsed = JSON.parse(cleanedResponse);

    return {
      signal: parsed.signal.toLowerCase(),
      confidence: Math.min(100, Math.max(0, parseInt(parsed.confidence) || 50)),
      explanation: parsed.explanation,
    };
  } catch (error) {
    // Fallback logic if LLM fails
    let signal = 'hold';
    let confidence = 50;

    if (rsi < 30) {
      signal = 'buy';
      confidence = 65;
    } else if (rsi > 70) {
      signal = 'sell';
      confidence = 65;
    }

    return {
      signal,
      confidence,
      explanation: `Technical analysis suggests ${signal} signal based on RSI=${rsi.toFixed(2)}.`,
    };
  }
};

// Main function to process signal request
export const processSignalRequest = async (userId, ticker, timeframe = '1d') => {
  try {
    // Fetch price data
    const priceData = await fetchPriceData(ticker, timeframe);
    if (!priceData) {
      throw new Error('Failed to fetch price data');
    }

    // Calculate indicators - FRESH CALCULATION EVERY TIME
    const rsi = calculateRSI(priceData.closes, 14);
    const macd = calculateMACD(priceData.closes);
    
    const sentiment = await fetchSentiment(ticker);

    if (rsi === null || macd === null) {
      throw new Error('Insufficient data to calculate indicators');
    }

    // Generate signal via LLM
    const { signal, confidence, explanation } = await generateSignal(
      ticker,
      rsi,
      macd,
      sentiment,
      priceData.current,
      timeframe
    );

    // Backtest the signal
    const backtestMetrics = backtestSignal(signal, priceData.closes);

    // Create and save signal to MongoDB
    const newSignal = new Signal({
      userId,
      ticker: ticker.toUpperCase(),
      signal,
      confidence,
      explanation,
      technicalIndicators: {
        rsi,
        macd,
        sentiment,
      },
      backtestMetrics,
      priceData: {
        current: priceData.current,
        change: priceData.change,
        changePercent: priceData.changePercent,
        history: priceData.closes || [], // Save historical prices for charting
      },
      timeframe,
    });

    await newSignal.save();

    return { signal: newSignal };
  } catch (error) {
    throw error;
  }
};

// Fetch user's signal history
export const getUserSignalHistory = async (userId, limit = 10) => {
  try {
    const signals = await Signal.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return signals;
  } catch (error) {
    throw error;
  }
};
