# InitBet

InitBet is a decentralized Dota 2 prediction market built on the Initia appchain. It allows users to place bets on professional Dota 2 matches using INIT tokens, leveraging Initia's native features like auto-signing for a seamless user experience.

## Architecture

The project is organized as a monorepo:
- `move/`: Smart contracts written in Move.
- `backend/`: Node.js Express server for match data and off-chain logic.
- `frontend/`: Next.js application for the user interface.
- `docker-compose.yml`: Local development environment setup (PostgreSQL, Redis, Backend, Frontend).

## Tech Stack

- **Smart Contracts**: Move VM (Initia)
- **Backend**: TypeScript, Express, Prisma, PostgreSQL, Redis
- **Frontend**: Next.js, React, InterwovenKit (Initia SDK), Zustand, React Query
- **Infrastructure**: Docker Compose, Railway

## Prerequisites

- Node.js (v20+)
- Docker and Docker Compose
- Initia Wallet (browser extension)

## Quick Start (Local Demo)

1. **Clone the repository**
   ```bash
   git clone https://github.com/PLACEHOLDER/initbet.git
   cd initbet
   ```

2. **Run the demo setup script**
   This script starts the core infrastructure and installs dependencies.
   ```bash
   ./scripts/demo.sh
   ```

3. **Start the applications**
   In two separate terminals:

   **Backend:**
   ```bash
   cd backend
   npm run dev
   ```

   **Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Access the app**
   - Backend: [http://localhost:3001](http://localhost:3001)
   - Frontend: [http://localhost:3000](http://localhost:3000)

## Manual Setup

If you prefer to set up the environment manually:

1. **Infrastructure**
   ```bash
   docker-compose up -d postgres redis
   ```

2. **Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   npx prisma migrate dev
   npm run db:seed
   npm run dev
   ```

3. **Frontend**
   ```bash
   cd frontend
   npm install --legacy-peer-deps
   npm run dev
   ```

## How Auto-Signing Works

InitBet utilizes Initia's InterwovenKit to provide a "Web2-like" betting experience:
1. **Connect**: Link your Initia wallet.
2. **Enable Auto-Signing**: Click the "Enable Auto-Signing" button to create a session key.
3. **Instant Bets**: Once enabled, bets can be placed instantly with a single click (⚡ button), bypassing manual wallet confirmations for every transaction. Session keys are stored securely and handled by the InterwovenKit provider.

## Demo Flow for Judges

1. **Connect Wallet**: Start at the home page and connect your Initia wallet.
2. **Enable Auto-Signing**: Toggle the auto-signing feature in the header.
3. **Place a Bet**: Select an active (LIVE) match, enter an amount, and click the ⚡ bet button.
4. **Watch Resolution**: The backend Oracle service automatically resolves matches. Check the "RESOLVED" tab or "My Bets" page to see your results.
5. **Leaderboard**: View the global leaderboard to see how your profit ranks against other users.

## Move Contract Deployment

To deploy the smart contracts to an Initia appchain:
```bash
initiad tx move publish ./move
```
Ensure your `initiad` CLI is configured with the correct RPC and account.

---

## Initia Hackathon Submission

- **Project Name**: InitBet — Dota 2 Prediction Market

### Project Overview
InitBet is a decentralized prediction market for Dota 2 esports matches
built on Initia appchain. Users bet INIT tokens on match outcomes with
automatic payouts via Move smart contracts. The platform generates revenue
through a 2% fee on winnings, collected transparently on-chain.

### Implementation Detail
- **Custom Implementation**: Full prediction market with dynamic odds
  calculated from pool sizes, automatic oracle-driven match resolution,
  2% fee treasury, and a leaderboard tracking top predictors by profit.
- **Native Feature**: Auto-signing session keys allow users to place
  multiple bets without a wallet popup for each transaction.
  One approval enables instant betting for up to 1 hour,
  creating a seamless UX for active match watchers.

### How to Run Locally
1. Clone repo and run: docker-compose up -d postgres redis
2. cd backend && npm ci && npm run db:seed && npm run dev
3. cd frontend && npm ci && npm run dev
4. Open http://localhost:3000
5. Connect Keplr/Leap wallet on Initia Testnet
