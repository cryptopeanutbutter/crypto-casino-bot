# Fake Crypto Casino Discord Bot

A TypeScript Discord bot that powers a fictional crypto casino and market simulation. All currencies are make-believe and for entertainment purposes only.

## Features

- Slash command architecture powered by `discord.js@14`
- MongoDB persistence with Mongoose models for users, bets, news, and guild configuration
- Decimal.js precision handling for all wallet and price math
- Market tick engine with configurable tail-event probabilities (including rare 10 000× shocks)
- Rich embed interactions for wallet, leaderboard, news feed, and coinflip mini-game
- Scheduled tasks for market ticks and wealth-based role recomputation

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB deployment

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root. All values must be strings unless specified.

```
DISCORD_TOKEN=
APPLICATION_ID=
MONGODB_URI=
GUILD_ID=
CHANNEL_COMMANDS_ID=
CHANNEL_LOGS_ID=
CHANNEL_MARKET_ID=
ROLE_OVERLORD_ID=
ROLE_WHALE_ID=
ROLE_INVESTOR_ID=
ROLE_TRADER_ID=
ROLE_ROOKIE_ID=
ADMIN_USER_IDS=
TICKS_PER_HOUR=1
P_WEEK_TARGET_10000X=0.5
Q_1000X=0.002
Q_100X=0.008
Q_10X=0.02
USE_WEEKLY_BACKSTOP=true
BACKSTOP_TRIGGER_HOURS=156
TOKENS=BTC,ETH,XMR,PDAI,RAIN,UPTOBER,PREDCOIN,DANNYDIME
START_PRICE_BTC=50000
START_PRICE_ETH=4000
START_PRICE_XMR=300
START_PRICE_PDAI=2
START_PRICE_RAIN=1.5
START_PRICE_UPTOBER=1
START_PRICE_PREDCoin=3
START_PRICE_DANNYDIME=0.9
```

### Commands

- `npm run build` – Compile TypeScript to JavaScript.
- `npm run start` – Launch the production bot from the `dist` folder.
- `npm run dev` – Run the bot directly via ts-node.
- `npm run deploy:commands` – Register slash commands for the configured guild.

### Initial Setup Checklist

1. Create Discord roles (Crypto Overlord, Whale, Investor, Trader, Rookie) beneath the bot’s highest role.
2. Create channels for commands, market feed, and audit logs. Copy their IDs into `.env`.
3. In the Discord Developer Portal, enable the **Server Members Intent** and **Message Content Intent**.
4. Invite the bot using OAuth scopes `bot` and `applications.commands`.
5. Populate MongoDB and start the bot: `npm run dev`.
6. Seed your first funds via `/admin airdrop` (command implementation pending in this scaffold).

## Development Notes

- The project runs in strict TypeScript mode.
- All economic math relies on `decimal.js` to preserve precision.
- MongoDB schema defaults mirror the specification and can be extended.
- Scheduler modules live in `src/economy` and `src/roles` for market ticks and auto-role assignment.

## Disclaimer

This application is **not** a real casino. All funds are virtual and hold no monetary value. Play responsibly and have fun.
