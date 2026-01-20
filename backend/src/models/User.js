import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      default: '',
    },
    lastName: {
      type: String,
      default: '',
    },
    preferences: {
      defaultTimeframe: {
        type: String,
        enum: ['1d', '4h', '1h', '15m', '5m'],
        default: '1d',
      },
      riskTolerance: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
      },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('User', userSchema);
