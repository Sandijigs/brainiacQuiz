# 🚀 MiniQuiz Deployment Guide

This guide will walk you through deploying MiniQuiz to production on Celo Sepolia testnet.

---

## 📋 Prerequisites

Before you begin, ensure you have:

- [ ] Celo wallet with private key
- [ ] Testnet CELO for gas fees ([Faucet](https://faucet.celo.org))
- [ ] Testnet cUSD for rewards ([Faucet](https://faucet.celo.org))
- [ ] Node.js >= 18.0.0 installed
- [ ] pnpm installed (`npm install -g pnpm`)
- [ ] Git installed
- [ ] Hosting accounts (Vercel, Render, etc.)

---

## 🎯 Deployment Steps

### Step 1: Deploy Smart Contracts to Celo Sepolia

1. **Configure environment**
   ```bash
   cd contracts
   cp .env.example .env
   ```

2. **Edit `.env` file**
   ```env
   # Your deployer wallet private key (KEEP SECRET!)
   PRIVATE_KEY=your_private_key_without_0x_prefix

   # Backend signer address (same wallet that signs payouts)
   BACKEND_SIGNER_ADDRESS=0xYourBackendSignerAddress

   # Optional: For contract verification
   CELOSCAN_API_KEY=your_celoscan_api_key
   ```

3. **Deploy contract**
   ```bash
   pnpm install
   pnpm deploy --network celo-sepolia
   ```

4. **Note the deployed address**
   ```
   ✅ MiniQuizManager deployed to: 0x...
   ```
   Save this address - you'll need it for all other services!

5. **Fund the contract with cUSD**
   ```bash
   # Update CONTRACT_ADDRESS in .env first
   CONTRACT_ADDRESS=0xYourDeployedContractAddress

   # Run funding script
   pnpm run fund
   ```

6. **Verify contract (optional but recommended)**
   ```bash
   npx hardhat verify --network celo-sepolia \
     <CONTRACT_ADDRESS> \
     "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1" \
     "<BACKEND_SIGNER_ADDRESS>"
   ```

---

### Step 2: Deploy Backend API

We'll use **Render** (free tier available) for this guide, but you can use any Node.js hosting.

#### Option A: Deploy to Render

1. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Create new Web Service on Render**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name**: miniquiz-backend
     - **Root Directory**: `backend`
     - **Environment**: Node
     - **Build Command**: `pnpm install && pnpm build`
     - **Start Command**: `pnpm start`

3. **Set Environment Variables**
   ```env
   PORT=3001
   NODE_ENV=production

   BACKEND_SIGNER_PRIVATE_KEY=your_private_key

   CONTRACT_ADDRESS=0xYourDeployedContractAddress
   CUSD_ADDRESS=0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1
   CELO_RPC_URL=https://forno.celo-sepolia.celo-testnet.org

   API_KEY=your_random_secure_api_key
   JWT_SECRET=your_random_jwt_secret

   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100

   DATABASE_PATH=./db/miniquiz.db
   CORS_ORIGIN=https://your-frontend-domain.vercel.app
   ```

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note your backend URL: `https://miniquiz-backend.onrender.com`

5. **Initialize Database**
   - SSH into your Render instance or use a temporary script to:
   ```bash
   pnpm db:setup
   pnpm db:seed
   ```

#### Option B: Deploy to Fly.io

1. **Install Fly CLI**
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. **Login and create app**
   ```bash
   cd backend
   fly auth login
   fly launch
   ```

3. **Set secrets**
   ```bash
   fly secrets set BACKEND_SIGNER_PRIVATE_KEY=your_key
   fly secrets set CONTRACT_ADDRESS=0x...
   fly secrets set API_KEY=your_api_key
   # ... (set all environment variables)
   ```

4. **Deploy**
   ```bash
   fly deploy
   ```

---

### Step 3: Deploy Relayer Service

The relayer needs to run continuously, so deploy it to a VPS or container service.

#### Option A: Deploy to Render (Background Worker)

1. **Create new Background Worker on Render**
   - Go to Render Dashboard
   - Click "New +" → "Background Worker"
   - Connect repository
   - Configure:
     - **Name**: miniquiz-relayer
     - **Root Directory**: `relayer`
     - **Build Command**: `pnpm install && pnpm build`
     - **Start Command**: `pnpm start`

2. **Set Environment Variables**
   ```env
   RELAYER_PRIVATE_KEY=same_as_backend_signer
   CONTRACT_ADDRESS=0xYourDeployedContractAddress
   CELO_RPC_URL=https://forno.celo-sepolia.celo-testnet.org
   BACKEND_API_URL=https://miniquiz-backend.onrender.com
   BACKEND_API_KEY=your_api_key
   POLL_INTERVAL_MS=30000
   MAX_GAS_PRICE_GWEI=5
   RELAYER_ENABLED=true
   DATABASE_PATH=./db/miniquiz.db
   ```

3. **Deploy and monitor logs**

#### Option B: Deploy to VPS (DigitalOcean, AWS, etc.)

1. **SSH into your VPS**
   ```bash
   ssh user@your-vps-ip
   ```

2. **Install Node.js and pnpm**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   npm install -g pnpm
   ```

3. **Clone repository**
   ```bash
   git clone <your-repo-url>
   cd miniquiz/relayer
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   nano .env  # Edit with your values
   ```

5. **Install dependencies and build**
   ```bash
   pnpm install
   pnpm build
   ```

6. **Run with PM2**
   ```bash
   npm install -g pm2
   pm2 start dist/index.js --name miniquiz-relayer
   pm2 save
   pm2 startup
   ```

---

### Step 4: Deploy Frontend

We'll use **Vercel** for the frontend.

1. **Prepare environment variables**
   Create a `.env.production` file in `frontend/`:
   ```env
   VITE_API_URL=https://miniquiz-backend.onrender.com/api
   VITE_CONTRACT_ADDRESS=0xYourDeployedContractAddress
   VITE_CUSD_ADDRESS=0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1
   VITE_CHAIN_ID=44787
   VITE_NETWORK_NAME=Celo Sepolia
   VITE_RPC_URL=https://forno.celo-sepolia.celo-testnet.org
   VITE_APP_NAME=MiniQuiz
   VITE_ENTRY_FEE=0.01
   ```

2. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

3. **Login to Vercel**
   ```bash
   vercel login
   ```

4. **Deploy**
   ```bash
   cd frontend
   vercel --prod
   ```

5. **Or use Vercel Dashboard**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Add New..." → "Project"
   - Import your GitHub repository
   - Configure:
     - **Framework Preset**: Vite
     - **Root Directory**: `frontend`
     - **Build Command**: `pnpm build`
     - **Output Directory**: `dist`
   - Add environment variables in Settings
   - Deploy

6. **Note your frontend URL**
   ```
   https://miniquiz.vercel.app
   ```

7. **Update CORS in backend**
   - Go back to Render dashboard
   - Update `CORS_ORIGIN` environment variable with your Vercel URL
   - Trigger redeploy

---

## ✅ Post-Deployment Checklist

After deployment, verify everything works:

- [ ] Smart contract is deployed and verified on Celoscan
- [ ] Contract is funded with cUSD (check balance)
- [ ] Backend API is accessible (check `/health` endpoint)
- [ ] Database is initialized with questions
- [ ] Relayer is running and processing payouts
- [ ] Frontend loads correctly
- [ ] Wallet connection works
- [ ] Can start a quiz and pay entry fee
- [ ] Can submit quiz and receive results
- [ ] Rewards are sent to wallet
- [ ] Leaderboard displays correctly
- [ ] Profile page works

---

## 🧪 Testing Your Deployment

### 1. Test Backend API
```bash
curl https://miniquiz-backend.onrender.com/health
# Should return: {"status":"ok","timestamp":"...","uptime":...}

curl https://miniquiz-backend.onrender.com/api/quiz/topics
# Should return: {"topics":[...]}
```

### 2. Test Contract
```bash
# Using cast (foundry) or custom script
cast call <CONTRACT_ADDRESS> "getBalance()" --rpc-url https://forno.celo-sepolia.celo-testnet.org
```

### 3. Test Frontend
- Open your Vercel URL
- Connect MiniPay or MetaMask
- Ensure you're on Celo Sepolia network
- Get testnet cUSD from faucet if needed
- Try completing a full quiz

### 4. Monitor Relayer
- Check logs in Render dashboard or via SSH
- Verify transactions on Celoscan
- Monitor wallet balance

---

## 🔍 Monitoring & Maintenance

### Logs

**Backend (Render)**
```bash
# View in Render dashboard or use CLI
render logs -s miniquiz-backend
```

**Relayer (Render)**
```bash
render logs -s miniquiz-relayer
```

**Relayer (VPS with PM2)**
```bash
pm2 logs miniquiz-relayer
pm2 monit
```

### Database Backups

**For Render/Hosted Services:**
- Set up periodic backups via their backup features
- Or SSH and copy database file:
```bash
scp user@host:/path/to/db/miniquiz.db ./backup-$(date +%Y%m%d).db
```

### Contract Monitoring

- Monitor contract balance regularly
- Fund when balance gets low
- Check for failed transactions on Celoscan

### Wallet Management

**Relayer Wallet:**
- Keep sufficient CELO for gas fees
- Monitor balance and set up alerts
- Use a dedicated wallet (not personal funds)

---

## 🔒 Security Best Practices

1. **Never commit private keys to Git**
   - Use environment variables only
   - Add `.env` to `.gitignore`

2. **Use different wallets for different purposes**
   - Deployer wallet
   - Backend signer wallet
   - Contract owner wallet

3. **Rotate API keys periodically**
   - Generate strong random keys
   - Update in all services

4. **Enable rate limiting**
   - Already configured in backend
   - Monitor for abuse

5. **Use HTTPS only**
   - All hosting platforms provide this
   - Never use HTTP in production

6. **Monitor contract balance**
   - Set up alerts for low balance
   - Fund before it runs out

7. **Keep dependencies updated**
   ```bash
   pnpm update --latest
   pnpm audit
   ```

---

## 🐛 Troubleshooting Deployment

### Backend Issues

**"Database is locked"**
- Ensure only one backend instance is running
- Check file permissions
- Use WAL mode (already configured)

**"Contract call failed"**
- Verify RPC URL is correct
- Check network connectivity
- Ensure contract address is correct

### Relayer Issues

**"Insufficient funds for gas"**
- Fund relayer wallet with CELO
- Check gas price limits

**"Signature verification failed"**
- Ensure `BACKEND_SIGNER_PRIVATE_KEY` is same in backend and relayer
- Check that address matches contract's `backendSigner`

### Frontend Issues

**"Wrong network"**
- Verify `VITE_CHAIN_ID` is set correctly (44787 for Sepolia)
- Check `VITE_RPC_URL`

**"API calls failing"**
- Check `VITE_API_URL` is correct
- Verify CORS settings in backend
- Check API is accessible

### Contract Issues

**"Entry fee transfer failed"**
- Player needs to approve cUSD first
- Check cUSD contract address is correct

**"Payout already claimed"**
- This is expected - payouts can only be claimed once
- Check if transaction already succeeded

---

## 🔄 Updating Your Deployment

### Update Smart Contract
```bash
cd contracts
# Deploy new version (new address)
pnpm deploy --network celo-sepolia

# Update CONTRACT_ADDRESS in all services
# Fund new contract
# Deprecate old contract
```

### Update Backend
```bash
git add .
git commit -m "Update backend"
git push origin main
# Render will auto-deploy
```

### Update Frontend
```bash
git add .
git commit -m "Update frontend"
git push origin main
# Vercel will auto-deploy
```

### Update Relayer
```bash
# For Render: same as backend
# For VPS:
ssh user@your-vps
cd miniquiz/relayer
git pull
pnpm install
pnpm build
pm2 restart miniquiz-relayer
```

---

## 💡 Tips for Hackathon Demos

1. **Pre-fund demo wallets**
   - Create test wallets with cUSD
   - Share private keys in demo (testnet only!)

2. **Seed more questions**
   - Add questions relevant to hackathon theme
   - Mix difficulties

3. **Monitor live during demo**
   - Have logs open
   - Watch transactions on Celoscan
   - Have backup plan if issues arise

4. **Prepare video/screenshots**
   - Record successful flow
   - Have screenshots ready
   - Prepare backup demo

5. **Set up analytics (optional)**
   - Google Analytics
   - Mixpanel
   - Custom event tracking

---

## 📞 Support

If you encounter issues:

1. Check logs first
2. Review this guide
3. Check GitHub issues
4. Ask in Celo Discord
5. Reach out to team

---

## 🎉 You're Done!

Congratulations! MiniQuiz is now live on Celo Sepolia.

**Share your deployment:**
- Frontend URL: `https://your-app.vercel.app`
- Contract: `https://sepolia.celoscan.io/address/<YOUR_CONTRACT>`

**Next steps:**
- Promote your app
- Gather feedback
- Add more quiz questions
- Monitor usage and iterate

Good luck with your hackathon! 🚀🌱
