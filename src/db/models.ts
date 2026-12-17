import { Schema, model, models, Types } from 'mongoose';

export type RoleTier = 'OVERLORD' | 'WHALE' | 'INVESTOR' | 'TRADER' | 'ROOKIE';

const decimalString = {
  type: String,
  required: true
};

const userSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    guildId: { type: String, required: true, index: true },
    balance: decimalString,
    holdings: {
      type: Map,
      of: String,
      default: {}
    },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    badges: { type: [String], default: [] },
    stats: {
      wins: { type: Number, default: 0 },
      losses: { type: Number, default: 0 },
      biggestWin: decimalString
    },
    roleTier: { type: String, enum: ['OVERLORD', 'WHALE', 'INVESTOR', 'TRADER', 'ROOKIE'], default: 'ROOKIE' }
  },
  { timestamps: true }
);

userSchema.index({ guildId: 1, userId: 1 }, { unique: true });

const tokenSchema = new Schema(
  {
    symbol: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    price: decimalString,
    supply: decimalString,
    volatility: { type: Number, default: 0.05 },
    lastAppliedNewsAt: Date
  },
  { timestamps: true }
);

const newsEventSchema = new Schema(
  {
    symbol: { type: String, required: true },
    headline: { type: String, required: true },
    sentiment: { type: String, enum: ['bull', 'bear', 'chaos'], required: true },
    reliability: { type: Number, min: 1, max: 5, required: true },
    scheduledFor: { type: Date, required: true },
    effectPct: { type: Number, required: true },
    canSeedTail: { type: Boolean, default: false },
    applied: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const betSchema = new Schema(
  {
    type: {
      type: String,
      enum: ['coinflip', 'crash', 'slots', 'blackjack', 'roulette', 'duel', 'crashpvp', 'dice', 'craps', 'wheel'],
      required: true
    },
    participants: { type: [String], required: true },
    amount: decimalString,
    outcome: { type: Schema.Types.Mixed },
    escrowId: { type: Types.ObjectId }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const guildConfigSchema = new Schema(
  {
    guildId: { type: String, required: true, unique: true },
    channelIds: {
      commands: { type: String, required: true },
      logs: { type: String, required: true },
      market: { type: String, required: true }
    },
    roleIds: {
      overlord: { type: String, required: true },
      whale: { type: String, required: true },
      investor: { type: String, required: true },
      trader: { type: String, required: true },
      rookie: { type: String, required: true }
    },
    messageFilters: {
      minLen: { type: Number, default: 12 },
      allowedChannels: { type: [String], default: [] }
    },
    thresholds: {
      traderMinPortfolio: decimalString
    },
    betLimits: {
      dailyCap: decimalString,
      perBetMax: decimalString
    },
    adminUserIds: { type: [String], default: [] }
  },
  { timestamps: true }
);

export const UserModel = models.User || model('User', userSchema);
export const TokenModel = models.Token || model('Token', tokenSchema);
export const NewsEventModel = models.NewsEvent || model('NewsEvent', newsEventSchema);
export const BetModel = models.Bet || model('Bet', betSchema);
export const GuildConfigModel = models.GuildConfig || model('GuildConfig', guildConfigSchema);
