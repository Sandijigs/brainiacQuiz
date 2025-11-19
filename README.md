# 🎮 MiniQuiz - Web3 Quiz Game on Celo

**MiniQuiz** is a mobile-first, blockchain-powered quiz game where players answer questions, earn cUSD rewards, and build daily streaks for bonus multipliers. Built on Celo with MiniPay integration.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Built on Celo](https://img.shields.io/badge/Built%20on-Celo-35D07F)](https://celo.org)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Deployment](#deployment)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Smart Contract](#smart-contract)
- [Testing](#testing)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

### Core Functionality
- 🎯 **Quick Quiz Sessions**: 5 questions per quiz, multiple topics
- 💰 **Instant cUSD Rewards**: Tiered rewards based on score (Gold/Silver/Bronze)
- 🔥 **Daily Streaks**: Build streaks for up to 1.5x reward multipliers
- 🏆 **Leaderboard**: Compete with other players globally
- 📊 **Player Profiles**: Track stats, earnings, and history
- 🔐 **MiniPay Integration**: Seamless mobile wallet experience

### Reward System
| Tier | Score Range | Base Reward |
|------|-------------|-------------|
| 🥇 Gold | 90-100% | 0.03 cUSD |
| 🥈 Silver | 80-89% | 0.015 cUSD |
| 🥉 Bronze | 60-79% | 0.005 cUSD |
| ❌ None | <60% | 0 cUSD |

**Streak Bonuses**: +10% per day (max +50%, capped at 0.05 cUSD total)

---

## 🛠 Tech Stack

### Frontend
- **React** + TypeScript
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Ethers.js** - Web3 integration
- **React Router** - Navigation

### Backend
- **Node.js** + TypeScript
- **Express** - REST API
- **SQLite** (better-sqlite3) - Database
- **Ethers.js** - Signature generation
- **Helmet** + Rate Limiting - Security

### Smart Contracts
- **Solidity** 0.8.20
- **Hardhat** - Development framework
- **OpenZeppelin** - Security standards
- **Celo** (Alfajores/Mainnet)

### Relayer
- **Node.js** + TypeScript
- **Ethers.js** - Transaction management
- Automated payout processing

---

## 📁 Project Structure

```
miniquiz/
├── frontend/              # React frontend application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── store/        # Zustand stores
│   │   ├── lib/          # Utilities and API clients
│   │   └── App.tsx       # Main app component
│   ├── index.html
│   └── package.json
│
├── backend/               # Express API server
│   ├── src/
│   │   ├── routes/       # API route handlers
│   │   ├── db/           # Database setup and seeds
│   │   ├── utils/        # Helper functions
│   │   ├── types/        # TypeScript types
│   │   └── server.ts     # Main server file
│   └── package.json
│
├── contracts/             # Smart contracts
│   ├── contracts/        # Solidity contracts
│   │   ├── MiniQuizManager.sol
│   │   └── MockERC20.sol
│   ├── scripts/          # Deployment scripts
│   ├── test/             # Contract tests
│   └── hardhat.config.ts
│
├── relayer/               # Automated payout service
│   ├── src/
│   │   ├── index.ts      # Main relayer logic
│   │   └── db.ts         # Database access
│   └── package.json
│
├── docs/                  # Documentation
│   ├── architecture.md
│   ├── api-reference.md
│   └── deployment.md
│
├── package.json           # Root package.json
├── pnpm-workspace.yaml    # Workspace configuration
└── README.md              # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0
- **Git**
- Celo wallet (MiniPay, MetaMask, etc.)
- Testnet cUSD for deployment

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd miniquiz
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**

   Copy `.env.example` files in each package and configure them:
   ```bash
   # In each directory (contracts, backend, frontend, relayer)
   cp .env.example .env
   # Edit .env files with your values
   ```

4. **Set up the database and seed questions**
   ```bash
   cd backend
   pnpm db:setup
   pnpm db:seed
   cd ..
   ```

5. **Deploy smart contracts** (Alfajores testnet)
   ```bash
   cd contracts
   # Make sure PRIVATE_KEY is set in .env
   pnpm deploy
   # Copy the deployed contract address to backend and frontend .env files
   cd ..
   ```

6. **Start development servers**
   ```bash
   # Start both backend and frontend
   pnpm dev

   # Or start all services including relayer
   pnpm dev:all
   ```

7. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001
   - API Health: http://localhost:3001/health

---

## 🎯 Usage Flow

### For Players

1. **Connect Wallet**
   - Open app in MiniPay or use MetaMask
   - Connect to Celo Alfajores network
   - Ensure you have at least 0.01 cUSD

2. **Start a Quiz**
   - Select a topic (Blockchain, DeFi, Celo, or Web3)
   - Approve cUSD spending (one-time)
   - Pay 0.01 cUSD entry fee

3. **Answer Questions**
   - Answer 5 multiple-choice questions
   - No time limit - take your time!
   - Review your answers before submitting

4. **Get Rewards**
   - See your score and reward tier
   - Rewards are automatically sent to your wallet
   - Build daily streaks for bonus multipliers

5. **Track Progress**
   - View your profile stats
   - Check quiz history
   - Compete on the leaderboard

### For Admins

1. **Access Admin Panel**
   - Navigate to `/admin`
   - Enter API key (set in backend `.env`)
   - View platform statistics

2. **Add Questions**
   - Select topic and difficulty
   - Write question and 4 options
   - Mark the correct answer
   - Submit to add to question pool

---

## 🏗 Architecture

### High-Level Flow

```
┌─────────────┐
│   Player    │
│  (MiniPay)  │
└──────┬──────┘
       │
       │ 1. Connect Wallet
       ▼
┌─────────────────────┐
│   Frontend (React)  │◄──── Vite Build
│   - Wallet Connect  │
│   - Quiz UI         │
│   - State Mgmt      │
└──────┬──────────────┘
       │
       │ 2. Pay Entry + Start Quiz
       ▼
┌──────────────────────────┐
│  Smart Contract (Celo)   │
│  - Collect Entry Fees    │
│  - Verify Signatures     │
│  - Execute Payouts       │
└──────────────────────────┘
       ▲
       │ 3. Submit Answers
       │
┌──────┴───────────────────┐
│   Backend API (Express)  │
│   - Validate Answers     │
│   - Calculate Rewards    │
│   - Generate Signature   │
│   - Store Results        │
└──────┬───────────────────┘
       │
       │ 4. Poll for Payouts
       ▼
┌─────────────────────┐
│  Relayer Service    │
│  - Check Pending    │
│  - Call Contract    │
│  - Send Rewards     │
└─────────────────────┘
```

### Smart Contract Architecture

**MiniQuizManager.sol** handles:
- Entry fee collection (0.01 cUSD)
- Signature-verified payouts
- Double-payout prevention
- Owner-controlled reward pool

Key functions:
- `payEntry()` - Player pays to start quiz
- `executePayout()` - Relayer sends rewards (signature-verified)
- `depositRewards()` - Owner funds the reward pool
- `getBalance()` - Check contract cUSD balance

### Backend Architecture

**RESTful API** with:
- **Authentication**: API key for admin routes
- **Rate Limiting**: 100 requests per 15 minutes
- **Database**: SQLite with WAL mode
- **Security**: Helmet, CORS, input validation

Key endpoints:
- `POST /api/quiz/start` - Start new quiz
- `POST /api/quiz/submit` - Submit answers + get signature
- `GET /api/leaderboard` - Get top players
- `GET /api/profile/:address` - Get player stats

### Relayer Architecture

**Automated Polling Service**:
- Polls database every 30 seconds
- Verifies backend signatures
- Submits transactions to contract
- Updates database with tx hashes
- Handles errors and retries

---

## 📡 API Reference

See [docs/api-reference.md](docs/api-reference.md) for complete API documentation.

### Quick Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/quiz/topics` | GET | Get quiz topics |
| `/api/quiz/start` | POST | Start new quiz |
| `/api/quiz/submit` | POST | Submit answers |
| `/api/leaderboard` | GET | Get leaderboard |
| `/api/profile/:address` | GET | Get player profile |
| `/api/admin/questions` | POST | Add question (admin) |
| `/api/admin/stats` | GET | Get stats (admin) |

---

## 📜 Smart Contract

### Deployment Addresses

| Network | Address |
|---------|---------|
| Celo Alfajores | `<DEPLOYED_ADDRESS>` |
| Celo Sepolia | `<DEPLOYED_ADDRESS>` |
| Celo Mainnet | TBD |

### Contract Interaction

**Get cUSD Balance:**
```javascript
const cUSD = await ethers.getContractAt("IERC20", CUSD_ADDRESS);
const balance = await cUSD.balanceOf(playerAddress);
```

**Pay Entry Fee:**
```javascript
await cUSD.approve(CONTRACT_ADDRESS, entryFee);
await miniQuiz.payEntry();
```

**Execute Payout (Relayer):**
```javascript
await miniQuiz.executePayout(
  playerAddress,
  amount,
  quizId,
  timestamp,
  signature
);
```

---

## 🧪 Testing

### Run Contract Tests
```bash
cd contracts
pnpm test

# With gas reporting
REPORT_GAS=true pnpm test

# With coverage
pnpm run coverage
```

### Run Backend Tests
```bash
cd backend
pnpm test

# Watch mode
pnpm test:watch
```

### Manual Testing

1. **Local Hardhat Node**
   ```bash
   cd contracts
   pnpm node
   ```

2. **Deploy to Local Node**
   ```bash
   pnpm deploy:local
   ```

3. **Run Frontend + Backend**
   ```bash
   cd ..
   pnpm dev
   ```

---

## 🌍 Deployment

### Deploy to Production

See [docs/deployment.md](docs/deployment.md) for detailed deployment guide.

#### 1. Deploy Smart Contract (Celo Alfajores)

```bash
cd contracts
cp .env.example .env
# Add PRIVATE_KEY and BACKEND_SIGNER_ADDRESS
pnpm deploy
# Note the deployed contract address
```

#### 2. Fund Contract with cUSD

```bash
# Update CONTRACT_ADDRESS in .env
pnpm run fund
```

#### 3. Deploy Backend (Render/Fly.io)

```bash
cd backend
# Set environment variables on your hosting platform
# Deploy via Git or CLI
```

#### 4. Start Relayer (VPS/Cloud)

```bash
cd relayer
# Set environment variables
pnpm start
```

#### 5. Deploy Frontend (Vercel)

```bash
cd frontend
# Set environment variables in Vercel dashboard
vercel deploy --prod
```

### Environment Configuration

Each service needs its own `.env` file. See `.env.example` files in each directory.

**Critical Variables:**
- `CONTRACT_ADDRESS` - Same across all services
- `BACKEND_SIGNER_PRIVATE_KEY` - Same wallet for backend + relayer
- `CUSD_ADDRESS` - Celo cUSD token address
- `CELO_RPC_URL` - Celo RPC endpoint

---

## 📊 Database Schema

### Tables

**questions**
```sql
- id (TEXT PRIMARY KEY)
- topic (TEXT)
- question (TEXT)
- options (TEXT JSON)
- correct_answer (INTEGER)
- difficulty (TEXT)
- created_at (INTEGER)
```

**quiz_sessions**
```sql
- id (TEXT PRIMARY KEY)
- player_address (TEXT)
- topic (TEXT)
- questions (TEXT JSON)
- answers (TEXT JSON)
- score (INTEGER)
- percentage (REAL)
- reward_tier (TEXT)
- reward_amount (TEXT)
- streak_multiplier (REAL)
- final_payout (TEXT)
- status (TEXT)
- payout_signature (TEXT)
- payout_tx_hash (TEXT)
- started_at (INTEGER)
- submitted_at (INTEGER)
- paid_at (INTEGER)
```

**players**
```sql
- address (TEXT PRIMARY KEY)
- total_quizzes (INTEGER)
- total_wins (INTEGER)
- total_earnings (TEXT)
- current_streak (INTEGER)
- longest_streak (INTEGER)
- last_quiz_date (TEXT)
- created_at (INTEGER)
- updated_at (INTEGER)
```

---

## 🎨 Mobile-First Design

MiniQuiz is built with mobile users in mind:

- ✅ Touch-optimized interface
- ✅ Responsive layouts (mobile, tablet, desktop)
- ✅ Safe area insets for iOS
- ✅ No pinch-to-zoom on mobile
- ✅ Bottom navigation for easy thumb access
- ✅ Large tap targets (minimum 44x44px)
- ✅ Smooth animations and transitions
- ✅ Optimized for low-end devices

---

## 🔒 Security Features

- **Smart Contract**: Signature verification, reentrancy guards, access control
- **Backend**: API key auth, rate limiting, input validation, helmet middleware
- **Frontend**: Wallet signature verification, secure RPC calls
- **Relayer**: Private key in environment, transaction nonce management

---

## 🎓 Educational Value

MiniQuiz teaches players about:
- **Blockchain** fundamentals
- **DeFi** concepts and protocols
- **Celo** platform and ecosystem
- **Web3** technologies and dApps

Perfect for hackathons, workshops, and onboarding new users to Web3!

---

## 📝 Scripts Reference

### Root Scripts
```bash
pnpm install:all    # Install all dependencies
pnpm dev            # Start backend + frontend
pnpm dev:all        # Start all services
pnpm build          # Build all packages
pnpm test           # Run all tests
pnpm clean          # Clean build artifacts
```

### Contract Scripts
```bash
pnpm compile        # Compile contracts
pnpm test           # Run tests
pnpm deploy         # Deploy to Alfajores
pnpm node           # Start local node
pnpm verify         # Verify on Celoscan
```

### Backend Scripts
```bash
pnpm dev            # Start dev server
pnpm build          # Build for production
pnpm start          # Start production server
pnpm test           # Run tests
pnpm db:setup       # Initialize database
pnpm db:seed        # Seed questions
```

### Frontend Scripts
```bash
pnpm dev            # Start dev server
pnpm build          # Build for production
pnpm preview        # Preview build
pnpm lint           # Lint code
```

### Relayer Scripts
```bash
pnpm dev            # Start in watch mode
pnpm build          # Build for production
pnpm start          # Start production relayer
```

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Update documentation
- Follow the existing code style
- Use meaningful commit messages

---

## 🐛 Troubleshooting

### Common Issues

**1. "Insufficient cUSD balance"**
- Get testnet cUSD from [Celo Faucet](https://faucet.celo.org)

**2. "Wrong network"**
- Switch to Celo Alfajores (Chain ID: 44787)

**3. "Contract not deployed"**
- Check `CONTRACT_ADDRESS` in `.env` files
- Redeploy contract if needed

**4. "Relayer not processing payouts"**
- Check relayer logs
- Verify relayer wallet has gas funds
- Check `BACKEND_SIGNER_PRIVATE_KEY` matches

**5. "Database locked"**
- Stop all services
- Delete `.db-wal` and `.db-shm` files
- Restart services

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

Built for the Celo ecosystem with ❤️

---

## 🔗 Links

- [Celo Documentation](https://docs.celo.org)
- [MiniPay Documentation](https://docs.minipay.com)
- [Hardhat Documentation](https://hardhat.org/docs)
- [React Documentation](https://react.dev)
- [Ethers.js Documentation](https://docs.ethers.org)

---

## 🎉 Acknowledgments

- Celo Foundation for the amazing blockchain platform
- MiniPay for mobile-first Web3 experience
- OpenZeppelin for security standards
- The entire Web3 community

---

**Built for hackathons, learning, and fun!** 🚀

Made with 🌱 on Celo
