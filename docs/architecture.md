# 🏗 MiniQuiz Architecture

This document provides a detailed overview of the MiniQuiz system architecture.

---

## 📊 System Overview

MiniQuiz is a decentralized quiz game built on the Celo blockchain with a mono-repo structure containing:

1. **Frontend** - React web app (Mobile-first)
2. **Backend** - Express REST API
3. **Smart Contracts** - Solidity on Celo
4. **Relayer** - Automated payout service

```
┌─────────────────────────────────────────────────────────┐
│                      USERS/PLAYERS                       │
│              (MiniPay, MetaMask, etc.)                   │
└───────────────────────┬─────────────────────────────────┘
                        │
                        │ Web3 Wallet Connect
                        ▼
┌─────────────────────────────────────────────────────────┐
│                   FRONTEND (React)                       │
│  • Wallet Integration (Ethers.js)                       │
│  • State Management (Zustand)                           │
│  • UI Components (Tailwind CSS)                         │
│  • Routing (React Router)                               │
└───────────────┬─────────────────────┬───────────────────┘
                │                     │
                │ API Calls           │ Direct Contract Calls
                ▼                     ▼
    ┌──────────────────────┐  ┌─────────────────────────┐
    │   BACKEND (Express)  │  │  SMART CONTRACT (Celo)  │
    │  • REST API          │  │  • Entry Fee Payment    │
    │  • SQLite DB         │  │  • Payout Execution     │
    │  • Signature Gen     │  │  • Signature Verify     │
    │  • Validation        │  │  • Owner Functions      │
    └──────────┬───────────┘  └────────────┬────────────┘
               │                           ▲
               │ Polls Pending             │
               │ Payouts                   │
               ▼                           │
    ┌────────────────────────┐            │
    │  RELAYER (Node.js)     │            │
    │  • Poll DB             │────────────┘
    │  • Call Contract       │  Send Transactions
    │  • Update Status       │
    └────────────────────────┘
```

---

## 🎯 Component Details

### 1. Frontend Application

**Technology Stack:**
- React 18 + TypeScript
- Vite (Build tool)
- Tailwind CSS
- Zustand (State management)
- Ethers.js (Web3 interaction)

**Key Features:**
- Mobile-first responsive design
- Wallet connection (MiniPay/MetaMask support)
- Quiz flow management
- Real-time state updates
- Transaction signing

**State Management:**
```typescript
// Wallet Store
- address, isConnected, provider, signer
- connect(), disconnect(), updateBalance()

// Quiz Store
- questions, answers, currentQuestionIndex
- setQuiz(), setAnswer(), nextQuestion()
```

**Routes:**
- `/` - Home page (wallet connect)
- `/topics` - Topic selection
- `/quiz/:id` - Quiz interface
- `/results/:id` - Results + rewards
- `/profile` - Player stats
- `/leaderboard` - Top players
- `/admin` - Admin panel

---

### 2. Backend API

**Technology Stack:**
- Node.js + TypeScript
- Express.js
- SQLite (better-sqlite3)
- Ethers.js (signature generation)
- Helmet + CORS + Rate limiting

**Database Schema:**

```sql
-- Quiz Questions
questions (
  id UUID PRIMARY KEY,
  topic TEXT,
  question TEXT,
  options JSON,
  correct_answer INTEGER,
  difficulty TEXT
)

-- Quiz Sessions
quiz_sessions (
  id UUID PRIMARY KEY,
  player_address TEXT,
  topic TEXT,
  questions JSON,
  answers JSON,
  score INTEGER,
  percentage REAL,
  reward_tier TEXT,
  reward_amount TEXT,
  streak_multiplier REAL,
  final_payout TEXT,
  status TEXT,
  payout_signature TEXT,
  payout_tx_hash TEXT,
  started_at TIMESTAMP,
  submitted_at TIMESTAMP,
  paid_at TIMESTAMP
)

-- Player Profiles
players (
  address TEXT PRIMARY KEY,
  total_quizzes INTEGER,
  total_wins INTEGER,
  total_earnings TEXT,
  current_streak INTEGER,
  longest_streak INTEGER,
  last_quiz_date TEXT
)
```

**API Endpoints:**

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/quiz/topics` | GET | Get available topics |
| `/api/quiz/start` | POST | Start new quiz |
| `/api/quiz/submit` | POST | Submit answers |
| `/api/profile/:address` | GET | Get player stats |
| `/api/leaderboard` | GET | Get rankings |
| `/api/admin/*` | * | Admin functions |

**Security Layers:**
1. Rate limiting (100 req/15min)
2. API key authentication (admin)
3. Input validation (Zod)
4. Helmet middleware
5. CORS configuration

---

### 3. Smart Contracts

**Contract: MiniQuizManager.sol**

**Inheritance:**
- `Ownable` - Access control
- `ReentrancyGuard` - Reentrancy protection

**State Variables:**
```solidity
IERC20 public immutable cUSD;        // cUSD token
address public backendSigner;         // Authorized signer
uint256 public entryFee;              // 0.01 cUSD
uint256 public constant MAX_PAYOUT;   // 0.05 cUSD
mapping(bytes32 => bool) usedQuizHashes;  // Prevent double payouts
mapping(address => uint256) totalEntriesPaid;  // Track entries
```

**Key Functions:**

1. **payEntry()**
   - Player approves cUSD
   - Transfers entry fee to contract
   - Emits `EntryPaid` event

2. **executePayout()**
   - Verifies backend signature
   - Checks not already paid
   - Validates timestamp (< 1 hour old)
   - Transfers reward to player
   - Marks as paid
   - Emits `PayoutExecuted` event

3. **depositRewards()** (anyone)
   - Fund contract with cUSD

4. **Admin Functions** (owner only)
   - `updateEntryFee()`
   - `updateBackendSigner()`
   - `withdrawFunds()`

**Security Features:**
- Signature verification (ECDSA)
- Double-payout prevention
- Timestamp validation
- Reentrancy guards
- Owner-only admin functions

---

### 4. Relayer Service

**Purpose:** Automate reward payouts

**Flow:**
```
1. Poll database every 30 seconds
2. Find quiz_sessions with status='submitted'
3. For each pending payout:
   a. Verify backend signature
   b. Check not already paid on-chain
   c. Call contract.executePayout()
   d. Wait for transaction confirmation
   e. Update database with tx hash
   f. Mark status='paid'
4. Sleep until next poll
```

**Configuration:**
- Poll interval: 30 seconds (configurable)
- Max gas price: 5 gwei (configurable)
- Retry on failure: Yes
- Transaction nonce management: Automatic

**Error Handling:**
- Already paid: Skip and mark in DB
- Insufficient gas: Log error and continue
- RPC error: Retry next poll
- Invalid signature: Log and skip

---

## 🔐 Security Architecture

### Signature Flow

**Backend Signs Payout:**
```javascript
// Backend generates message hash
const messageHash = ethers.solidityPackedKeccak256(
  ['address', 'uint256', 'bytes32', 'uint256'],
  [playerAddress, amount, quizId, timestamp]
);

// Backend signs with private key
const signature = await wallet.signMessage(
  ethers.getBytes(messageHash)
);
```

**Contract Verifies:**
```solidity
// Contract recreates hash
bytes32 messageHash = keccak256(
  abi.encodePacked(player, amount, quizId, timestamp)
);

// Contract verifies signer
bytes32 ethSignedHash = messageHash.toEthSignedMessageHash();
address recoveredSigner = ethSignedHash.recover(signature);
require(recoveredSigner == backendSigner, "Invalid signature");
```

This ensures:
- Only backend can authorize payouts
- Payouts match quiz results
- No one can fake payouts
- Relayer just executes (can't modify)

### Anti-Cheat Measures

1. **Quiz Session Binding**
   - Questions stored in backend
   - Answers validated server-side
   - Quiz ID tied to player address

2. **Time Validation**
   - Quiz start timestamp recorded
   - Minimum time requirement (10 seconds)
   - Payout signature expires (1 hour)

3. **Rate Limiting**
   - Max 100 requests per 15 minutes
   - Per-IP tracking
   - Prevents API spam

4. **Double-Payout Prevention**
   - Contract tracks used quiz hashes
   - One payout per quiz session
   - Database status tracking

---

## 🔄 Data Flow

### Complete Quiz Flow

**Step 1: Start Quiz**
```
Player → Frontend → Backend API
  1. Player selects topic
  2. Frontend calls /api/quiz/start
  3. Backend:
     - Selects 5 random questions
     - Creates quiz session in DB
     - Returns questions (without answers)
```

**Step 2: Pay Entry Fee**
```
Player → Frontend → Smart Contract
  1. Player approves cUSD spending
  2. Frontend calls contract.payEntry()
  3. Contract transfers 0.01 cUSD from player
  4. Contract emits EntryPaid event
```

**Step 3: Play Quiz**
```
Player → Frontend (Local State)
  1. Player answers 5 questions
  2. State managed by Zustand
  3. Progress tracked locally
```

**Step 4: Submit & Get Signature**
```
Player → Frontend → Backend API
  1. Frontend calls /api/quiz/submit
  2. Backend:
     - Validates answers
     - Calculates score
     - Determines reward tier
     - Checks/updates streak
     - Generates payout signature
     - Stores result in DB
     - Returns results + signature
```

**Step 5: Automated Payout**
```
Relayer → Smart Contract → Player
  1. Relayer polls DB (every 30s)
  2. Finds pending payouts
  3. Calls contract.executePayout()
  4. Contract:
     - Verifies signature
     - Checks not already paid
     - Transfers cUSD to player
     - Emits PayoutExecuted event
  5. Relayer updates DB status
```

---

## 📈 Scalability Considerations

### Current Limitations

- **SQLite**: Single file database
  - Good for: <100k quizzes
  - Scale to: PostgreSQL for production

- **Relayer**: Single instance
  - Good for: Moderate load
  - Scale to: Multiple relayers with job queue

- **Backend**: Single server
  - Good for: Hackathon/MVP
  - Scale to: Load balancer + multiple instances

### Scaling Strategy

**Phase 1 (Current):**
- SQLite + Single backend + Single relayer
- Target: 100-1000 daily users

**Phase 2 (Growth):**
- PostgreSQL + Multiple backend instances
- Redis for caching
- Job queue (Bull/RabbitMQ) for relayer
- CDN for frontend

**Phase 3 (Scale):**
- Kubernetes deployment
- Database replicas
- Multiple relayers across regions
- Analytics pipeline

---

## 🔌 Integration Points

### MiniPay Integration

**Detection:**
```javascript
const isMiniPay =
  navigator.userAgent.includes('minipay') ||
  window.ethereum?.isMiniPay === true;
```

**Connection:**
```javascript
// Standard Web3 connection
await window.ethereum.request({
  method: 'eth_requestAccounts'
});
```

**Advantages:**
- Pre-installed on Opera Mini
- Mobile-optimized
- Easy onboarding
- Built-in cUSD support

### Celo Network

**RPC Endpoints:**
- Alfajores: `https://alfajores-forno.celo-testnet.org`
- Sepolia: `https://forno.celo-sepolia.celo-testnet.org`
- Mainnet: `https://forno.celo.org`

**Token Addresses:**
- cUSD (Alfajores): `0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1`
- cUSD (Mainnet): `0x765DE816845861e75A25fCA122bb6898B8B1282a`

---

## 🧪 Testing Strategy

### Contract Tests (Hardhat)
- Unit tests for all functions
- Integration tests
- Edge cases
- Gas optimization tests

### Backend Tests (Jest)
- API endpoint tests
- Database operations
- Reward calculations
- Signature generation

### Frontend Tests (Optional)
- Component tests (Vitest)
- E2E tests (Playwright)

### Manual Testing
- Local deployment
- Testnet deployment
- User flow testing

---

## 📊 Monitoring & Observability

### Metrics to Track

**Smart Contract:**
- Total entries collected
- Total payouts executed
- Contract balance
- Failed transactions

**Backend:**
- API response times
- Error rates
- Active quiz sessions
- Database size

**Relayer:**
- Payouts processed
- Failed transactions
- Wallet balance
- Queue size

### Logging

**Backend:**
```javascript
morgan('combined')  // HTTP request logging
console.log/error   // Application logging
```

**Relayer:**
```javascript
console.log('✅ Payout successful')
console.error('❌ Payout failed')
```

**Contract:**
```solidity
event EntryPaid(...)
event PayoutExecuted(...)
```

---

## 🔮 Future Enhancements

1. **Multiplayer Mode**
   - Real-time competitive quizzes
   - Leaderboard prizes

2. **NFT Achievements**
   - Award NFTs for milestones
   - Collectible badges

3. **Custom Quizzes**
   - User-generated content
   - Community voting

4. **Mobile App**
   - Native iOS/Android apps
   - Better MiniPay integration

5. **Advanced Analytics**
   - Player insights
   - Topic performance
   - Retention metrics

6. **Social Features**
   - Friend challenges
   - Share results
   - Team competitions

---

## 📚 Technical Decisions

### Why SQLite?
- Simple setup for hackathons
- No external dependencies
- Good enough for MVP
- Easy to migrate to Postgres

### Why Relayer?
- Users don't pay gas for rewards
- Better UX (automatic payouts)
- Backend controls payout logic
- Signature verification on-chain

### Why Mono-repo?
- Easier development
- Shared types
- Coordinated deploys
- Single source of truth

### Why Zustand over Redux?
- Simpler API
- Less boilerplate
- Better TypeScript support
- Smaller bundle size

---

## 🎓 Learning Resources

- [Celo Documentation](https://docs.celo.org)
- [Hardhat Docs](https://hardhat.org)
- [React Docs](https://react.dev)
- [Ethers.js Docs](https://docs.ethers.org)
- [Solidity Docs](https://docs.soliditylang.org)

---

**Built with 🌱 on Celo**
