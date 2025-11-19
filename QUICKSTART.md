# 🚀 MiniQuiz Quick Start Guide

Get MiniQuiz running locally in 5 minutes!

---

## ⚡ Quick Setup

### 1. Install Prerequisites

```bash
# Check Node.js version (need >= 18.0.0)
node --version

# Install pnpm if you don't have it
npm install -g pnpm
```

### 2. Clone & Install

```bash
# Navigate to the project
cd Miniquiz

# Run the setup script
./scripts/setup.sh

# Or manually:
pnpm install
```

### 3. Configure Environment

Edit the `.env` files that were created:

**contracts/.env:**
```env
PRIVATE_KEY=your_wallet_private_key_without_0x
BACKEND_SIGNER_ADDRESS=0xYourWalletAddress
```

**backend/.env:**
```env
BACKEND_SIGNER_PRIVATE_KEY=same_as_above_private_key
API_KEY=any_random_string_for_admin
```

**frontend/.env:**
```env
# Update after deploying contract
VITE_CONTRACT_ADDRESS=0x...
```

### 4. Deploy Smart Contract

```bash
cd contracts

# Make sure you have testnet CELO for gas
# Get from: https://faucet.celo.org

pnpm deploy

# Copy the deployed contract address
# Update it in backend/.env and frontend/.env
```

### 5. Fund Contract with cUSD

```bash
# Still in contracts directory
# Get testnet cUSD from: https://faucet.celo.org

# Update CONTRACT_ADDRESS in .env
pnpm run fund
```

### 6. Start Development Servers

```bash
# From root directory
cd ..

# Start backend + frontend
pnpm dev

# Or start everything including relayer
pnpm dev:all
```

### 7. Access the App

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

---

## 🎮 Test the Full Flow

1. **Open Frontend** (http://localhost:5173)

2. **Connect Wallet**
   - Use MetaMask or MiniPay
   - Switch to Celo Alfajores testnet
   - Get testnet cUSD from faucet if needed

3. **Start a Quiz**
   - Select a topic
   - Approve cUSD spending (one-time)
   - Pay 0.01 cUSD entry fee

4. **Play Quiz**
   - Answer 5 questions
   - Submit when done

5. **View Results**
   - See your score and reward
   - Relayer will send reward automatically
   - Check your wallet for cUSD!

6. **Check Profile**
   - View stats and history
   - Check leaderboard

---

## 🧪 Run Tests

```bash
# Test smart contracts
cd contracts
pnpm test

# Test backend (optional)
cd ../backend
pnpm test
```

---

## 🐛 Troubleshooting

### "Insufficient cUSD balance"
Get testnet cUSD from [Celo Faucet](https://faucet.celo.org)

### "Wrong network"
Switch MetaMask to Celo Alfajores (Chain ID: 44787)

### "Contract not deployed"
Check `CONTRACT_ADDRESS` in `.env` files

### "Relayer not sending rewards"
- Check relayer is running
- Check relayer wallet has CELO for gas
- Check logs for errors

### "Database locked"
Stop all services and restart

---

## 📁 Project Structure

```
miniquiz/
├── frontend/          # React app
├── backend/           # Express API
├── contracts/         # Solidity contracts
├── relayer/           # Payout automation
├── docs/              # Documentation
└── scripts/           # Helper scripts
```

---

## 🔗 Useful Commands

```bash
# Root commands
pnpm install        # Install all dependencies
pnpm dev            # Start backend + frontend
pnpm dev:all        # Start all services
pnpm test           # Run all tests
pnpm build          # Build all packages

# Contract commands
cd contracts
pnpm compile        # Compile contracts
pnpm test           # Test contracts
pnpm deploy         # Deploy to testnet

# Backend commands
cd backend
pnpm dev            # Start dev server
pnpm db:setup       # Setup database
pnpm db:seed        # Seed questions

# Frontend commands
cd frontend
pnpm dev            # Start dev server
pnpm build          # Build for production
```

---

## 📚 Next Steps

Once you have it running locally:

1. **Read the full [README.md](README.md)** for detailed info
2. **Check [docs/deployment.md](docs/deployment.md)** to deploy to production
3. **Review [docs/api-reference.md](docs/api-reference.md)** for API docs
4. **See [docs/architecture.md](docs/architecture.md)** to understand the system

---

## 🎯 For Hackathon Judges

**What to look at:**
1. Mobile-first UI (resize browser or use dev tools)
2. Wallet integration (MiniPay detection)
3. Complete quiz flow (entry fee → quiz → reward)
4. Smart contract interaction (on Celo testnet)
5. Relayer automation (rewards sent automatically)
6. Streak system (play daily for bonuses)
7. Leaderboard and profiles

**Demo Flow:**
1. Connect wallet → 2. Pay entry → 3. Play quiz → 4. Get reward → 5. Check profile

---

## 💡 Pro Tips

- **Use MiniPay** for the full mobile experience
- **Build daily streaks** to maximize rewards
- **Check the admin panel** (/admin) with API key
- **Monitor transactions** on Celoscan
- **Watch relayer logs** to see payouts happening

---

## 🆘 Need Help?

- **Documentation**: See `docs/` folder
- **Issues**: Check GitHub issues
- **Community**: Celo Discord

---

**Built with 🌱 on Celo • Ready for Production** 🚀
