import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema(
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
    timeframe: {
      type: String,
      enum: ['1d', '4h', '1h', '15m', '5m'],
      default: '1d',
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicates
watchlistSchema.index({ userId: 1, ticker: 1, timeframe: 1 }, { unique: true });

export default mongoose.model('Watchlist', watchlistSchema);
