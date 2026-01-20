import mongoose from 'mongoose';

const signalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ticker: {
      type: String,
      required: true,
      uppercase: true,
    },
    signal: {
      type: String,
      enum: ['buy', 'sell', 'hold'],
      required: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    explanation: {
      type: String,
      required: true,
    },
    technicalIndicators: {
      rsi: {
        type: Number,
        required: true,
      },
      macd: {
        value: Number,
        signal: Number,
        histogram: Number,
      },
      sentiment: {
        score: Number,
        label: String,
      },
    },
    backtestMetrics: {
      sharpeRatio: {
        type: Number,
        default: null,
      },
      totalReturn: {
        type: Number,
        default: null,
      },
      winRate: {
        type: Number,
        default: null,
      },
      maxDrawdown: {
        type: Number,
        default: null,
      },
    },
    priceData: {
      current: Number,
      change: Number,
      changePercent: Number,
      history: [Number], // Historical close prices for charting
    },
    timeframe: {
      type: String,
      enum: ['1d', '4h', '1h', '15m', '5m'],
      default: '1d',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Signal', signalSchema);
