import express from 'express';
import protect from '../middleware/auth.js';
import { processSignalRequest, getUserSignalHistory } from '../services/signalService.js';
import Watchlist from '../models/Watchlist.js';
import Signal from '../models/Signal.js';

const router = express.Router();

// Helper function to retry with exponential backoff
const retryWithBackoff = async (fn, maxRetries = 3, delayMs = 1000) => {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (attempt < maxRetries) {
        const waitTime = delayMs * Math.pow(2, attempt - 1); // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }
  
  throw new Error(`Failed after ${maxRetries} attempts: ${lastError.message}`);
};

// Generate a new signal
router.post('/generate-signal', protect, async (req, res) => {
  try {
    const { ticker, timeframe } = req.body;

    if (!ticker) {
      return res.status(400).json({ error: 'Ticker is required' });
    }
    
    // Use retry logic for signal generation
    const result = await retryWithBackoff(
      () => processSignalRequest(req.userId, ticker, timeframe || '1d'),
      3, // max retries
      1500 // initial delay in ms
    );

    res.json({
      message: 'Signal generated successfully',
      data: result.signal,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get signal history
router.get('/history/:userId', protect, async (req, res) => {
  try {
    // Verify user is fetching their own history or is an admin
    if (req.userId.toString() !== req.params.userId && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const signals = await getUserSignalHistory(req.params.userId, limit);

    res.json({
      message: 'Signal history retrieved',
      data: signals,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== WATCHLIST ENDPOINTS =====

// Get user's watchlist
router.get('/watchlist/:userId', protect, async (req, res) => {
  try {
    if (req.userId.toString() !== req.params.userId && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const watchlist = await Watchlist.find({ userId: req.params.userId }).sort({ addedAt: -1 });

    res.json({
      message: 'Watchlist retrieved',
      data: watchlist,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add ticker to watchlist
router.post('/watchlist/add', protect, async (req, res) => {
  try {
    const { ticker, timeframe } = req.body;

    if (!ticker) {
      return res.status(400).json({ error: 'Ticker is required' });
    }

    // Check if already exists
    const existing = await Watchlist.findOne({
      userId: req.userId,
      ticker: ticker.toUpperCase(),
      timeframe: timeframe || '1d',
    });

    if (existing) {
      return res.status(400).json({ error: 'Ticker already in watchlist' });
    }

    const watchlistItem = new Watchlist({
      userId: req.userId,
      ticker: ticker.toUpperCase(),
      timeframe: timeframe || '1d',
    });

    await watchlistItem.save();

    res.json({
      message: 'Added to watchlist',
      data: watchlistItem,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove ticker from watchlist
router.delete('/watchlist/remove/:tickerId', protect, async (req, res) => {
  try {
    const watchlistItem = await Watchlist.findById(req.params.tickerId);

    if (!watchlistItem) {
      return res.status(404).json({ error: 'Watchlist item not found' });
    }

    if (watchlistItem.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Watchlist.findByIdAndDelete(req.params.tickerId);

    res.json({ message: 'Removed from watchlist' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== SIGNAL HISTORY DELETE ENDPOINT =====

// Delete a signal from history
router.delete('/history/remove/:signalId', protect, async (req, res) => {
  try {
    const signal = await Signal.findById(req.params.signalId);

    if (!signal) {
      return res.status(404).json({ error: 'Signal not found' });
    }

    if (signal.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Signal.findByIdAndDelete(req.params.signalId);

    res.json({ message: 'Signal removed from history' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
