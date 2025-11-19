# 📡 MiniQuiz API Reference

Complete API documentation for the MiniQuiz backend.

**Base URL**: `http://localhost:3001/api` (development) or your deployed URL

---

## 📋 Table of Contents

- [Authentication](#authentication)
- [Quiz Endpoints](#quiz-endpoints)
- [Profile Endpoints](#profile-endpoints)
- [Leaderboard Endpoints](#leaderboard-endpoints)
- [Admin Endpoints](#admin-endpoints)
- [Error Responses](#error-responses)
- [Rate Limiting](#rate-limiting)

---

## 🔐 Authentication

Most endpoints are public. Admin endpoints require an API key.

### Admin Authentication

Include API key in request headers:
```
X-API-Key: your_api_key_here
```

---

## 🎯 Quiz Endpoints

### Get Available Topics

Get list of quiz topics.

**Endpoint**: `GET /quiz/topics`

**Response**:
```json
{
  "topics": [
    {
      "id": "blockchain",
      "name": "Blockchain Basics",
      "description": "Learn about blockchain technology fundamentals",
      "icon": "🔗"
    },
    {
      "id": "defi",
      "name": "DeFi",
      "description": "Decentralized Finance concepts and protocols",
      "icon": "💰"
    },
    {
      "id": "celo",
      "name": "Celo Platform",
      "description": "Celo blockchain and ecosystem",
      "icon": "🌱"
    },
    {
      "id": "web3",
      "name": "Web3",
      "description": "Decentralized web and applications",
      "icon": "🌐"
    }
  ]
}
```

---

### Start New Quiz

Start a new quiz session.

**Endpoint**: `POST /quiz/start`

**Request Body**:
```json
{
  "playerAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "topic": "blockchain"
}
```

**Response**:
```json
{
  "quizId": "550e8400-e29b-41d4-a716-446655440000",
  "topic": "blockchain",
  "questions": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "question": "What is a blockchain?",
      "options": [
        "A distributed ledger technology",
        "A type of cryptocurrency",
        "A mining algorithm",
        "A wallet application"
      ],
      "difficulty": "easy"
    }
    // ... 4 more questions
  ],
  "startedAt": 1704067200
}
```

**Errors**:
- `400` - Invalid request (missing fields, invalid topic)
- `500` - Server error

---

### Submit Quiz Answers

Submit answers and get results with payout signature.

**Endpoint**: `POST /quiz/submit`

**Request Body**:
```json
{
  "quizId": "550e8400-e29b-41d4-a716-446655440000",
  "playerAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "answers": [0, 2, 1, 3, 0]
}
```

**Response**:
```json
{
  "quizId": "550e8400-e29b-41d4-a716-446655440000",
  "score": 4,
  "totalQuestions": 5,
  "percentage": 80,
  "rewardTier": "silver",
  "baseReward": "15000000000000000",
  "streakMultiplier": 1.2,
  "currentStreak": 2,
  "finalPayout": "18000000000000000",
  "signature": "0x1234567890abcdef...",
  "timestamp": 1704067300,
  "quizIdHash": "0xabcdef1234567890..."
}
```

**Reward Tiers**:
- `gold`: 90-100% (0.03 cUSD)
- `silver`: 80-89% (0.015 cUSD)
- `bronze`: 60-79% (0.005 cUSD)
- `none`: <60% (0 cUSD)

**Errors**:
- `400` - Invalid request (wrong number of answers, invalid quiz)
- `404` - Quiz not found
- `500` - Server error

---

### Get Quiz Details

Get details of a specific quiz session.

**Endpoint**: `GET /quiz/:id`

**Response**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "topic": "blockchain",
  "status": "submitted",
  "score": 4,
  "percentage": 80,
  "rewardTier": "silver",
  "finalPayout": "18000000000000000",
  "startedAt": 1704067200,
  "submittedAt": 1704067300
}
```

**Errors**:
- `404` - Quiz not found

---

## 👤 Profile Endpoints

### Get Player Profile

Get player statistics and recent quiz history.

**Endpoint**: `GET /profile/:address`

**Parameters**:
- `address` - Player's wallet address

**Response**:
```json
{
  "address": "0x742d35cc6634c0532925a3b844bc9e7595f0beb",
  "stats": {
    "totalQuizzes": 15,
    "totalWins": 12,
    "totalEarnings": "450000000000000000",
    "currentStreak": 3,
    "longestStreak": 7,
    "winRate": "80.00"
  },
  "recentQuizzes": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "topic": "blockchain",
      "score": 4,
      "percentage": 80,
      "reward_tier": "silver",
      "final_payout": "18000000000000000",
      "submitted_at": 1704067300
    }
    // ... more quizzes
  ],
  "lastQuizDate": "2024-01-01"
}
```

**Errors**:
- `400` - Invalid address
- `404` - Player not found
- `500` - Server error

---

### Get Quiz History

Get paginated quiz history for a player.

**Endpoint**: `GET /profile/:address/history`

**Query Parameters**:
- `limit` - Number of results (default: 20, max: 100)
- `offset` - Pagination offset (default: 0)

**Response**:
```json
{
  "quizzes": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "topic": "blockchain",
      "score": 4,
      "percentage": 80,
      "reward_tier": "silver",
      "final_payout": "18000000000000000",
      "status": "paid",
      "started_at": 1704067200,
      "submitted_at": 1704067300
    }
    // ... more quizzes
  ],
  "pagination": {
    "limit": 20,
    "offset": 0,
    "total": 15
  }
}
```

---

## 🏆 Leaderboard Endpoints

### Get Leaderboard

Get top players ranked by earnings.

**Endpoint**: `GET /leaderboard`

**Query Parameters**:
- `limit` - Number of results (default: 50, max: 100)
- `offset` - Pagination offset (default: 0)

**Response**:
```json
{
  "leaderboard": [
    {
      "address": "0x742d35cc6634c0532925a3b844bc9e7595f0beb",
      "total_quizzes": 25,
      "total_wins": 20,
      "total_earnings": "750000000000000000",
      "earnings_cusd": 0.75,
      "current_streak": 5,
      "longest_streak": 10,
      "win_rate": 80.0
    }
    // ... more players
  ],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 100
  }
}
```

---

### Get Top Players

Get top N players (shortcut endpoint).

**Endpoint**: `GET /leaderboard/top/:count`

**Parameters**:
- `count` - Number of players (max: 100)

**Response**:
```json
{
  "leaderboard": [
    // ... top players (same format as /leaderboard)
  ]
}
```

---

## 🔐 Admin Endpoints

All admin endpoints require API key authentication.

### Get Platform Statistics

Get overall platform statistics.

**Endpoint**: `GET /admin/stats`

**Headers**:
```
X-API-Key: your_api_key
```

**Response**:
```json
{
  "stats": {
    "totalPlayers": { "count": 150 },
    "totalQuizzes": { "count": 500 },
    "totalQuestions": { "count": 50 },
    "totalEarnings": { "sum": 15.5 },
    "questionsByTopic": [
      { "topic": "blockchain", "count": 15 },
      { "topic": "defi", "count": 12 },
      { "topic": "celo", "count": 10 },
      { "topic": "web3", "count": 13 }
    ],
    "quizzesByStatus": [
      { "status": "started", "count": 5 },
      { "status": "submitted", "count": 10 },
      { "status": "paid", "count": 485 }
    ]
  }
}
```

---

### Add Question

Add a new quiz question.

**Endpoint**: `POST /admin/questions`

**Headers**:
```
X-API-Key: your_api_key
```

**Request Body**:
```json
{
  "topic": "blockchain",
  "question": "What is a smart contract?",
  "options": [
    "Self-executing code on blockchain",
    "A legal document",
    "A trading algorithm",
    "A wallet contract"
  ],
  "correct_answer": 0,
  "difficulty": "easy"
}
```

**Response**:
```json
{
  "message": "Question added successfully",
  "id": "123e4567-e89b-12d3-a456-426614174000"
}
```

**Validation**:
- `topic`: Must be one of: blockchain, defi, celo, web3
- `options`: Must be array of exactly 4 strings
- `correct_answer`: Must be 0-3
- `difficulty`: Must be: easy, medium, hard

**Errors**:
- `400` - Invalid request
- `401` - Unauthorized (invalid API key)
- `500` - Server error

---

### Get All Questions

Get all questions (includes correct answers).

**Endpoint**: `GET /admin/questions`

**Headers**:
```
X-API-Key: your_api_key
```

**Query Parameters**:
- `topic` - Optional: filter by topic

**Response**:
```json
{
  "questions": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "topic": "blockchain",
      "question": "What is a blockchain?",
      "options": [
        "A distributed ledger technology",
        "A type of cryptocurrency",
        "A mining algorithm",
        "A wallet application"
      ],
      "correct_answer": 0,
      "difficulty": "easy",
      "created_at": 1704067200
    }
    // ... more questions
  ]
}
```

---

### Update Question

Update an existing question.

**Endpoint**: `PUT /admin/questions/:id`

**Headers**:
```
X-API-Key: your_api_key
```

**Request Body** (all fields optional):
```json
{
  "topic": "blockchain",
  "question": "Updated question text",
  "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
  "correct_answer": 1,
  "difficulty": "medium"
}
```

**Response**:
```json
{
  "message": "Question updated successfully"
}
```

**Errors**:
- `404` - Question not found

---

### Delete Question

Delete a question.

**Endpoint**: `DELETE /admin/questions/:id`

**Headers**:
```
X-API-Key: your_api_key
```

**Response**:
```json
{
  "message": "Question deleted successfully"
}
```

**Errors**:
- `404` - Question not found

---

## ❌ Error Responses

All errors follow this format:

```json
{
  "error": "Error message describing what went wrong"
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (missing/invalid API key)
- `404` - Not Found
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

### Common Error Messages

```json
{
  "error": "playerAddress and topic are required"
}

{
  "error": "Invalid player address"
}

{
  "error": "Quiz session not found"
}

{
  "error": "Exactly 5 answers required"
}

{
  "error": "Unauthorized"
}

{
  "error": "Too many requests from this IP, please try again later."
}
```

---

## 🚦 Rate Limiting

API is rate-limited to prevent abuse:

- **Window**: 15 minutes
- **Max Requests**: 100 per IP
- **Headers**:
  - `RateLimit-Limit`: Maximum requests allowed
  - `RateLimit-Remaining`: Requests remaining
  - `RateLimit-Reset`: Time when limit resets

When rate limit is exceeded:
```json
{
  "error": "Too many requests from this IP, please try again later."
}
```

---

## 🔄 Data Types

### Player Address
- Format: Ethereum address (0x + 40 hex characters)
- Example: `0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb`
- Case-insensitive

### Quiz ID
- Format: UUID v4
- Example: `550e8400-e29b-41d4-a716-446655440000`

### Amounts
- Format: String representation of wei (18 decimals)
- Example: `"15000000000000000"` = 0.015 cUSD
- To convert: `amount / 10^18`

### Timestamps
- Format: Unix timestamp (seconds since epoch)
- Example: `1704067200`

### Topics
- Valid values: `blockchain`, `defi`, `celo`, `web3`

### Difficulties
- Valid values: `easy`, `medium`, `hard`

### Reward Tiers
- Valid values: `gold`, `silver`, `bronze`, `none`

### Quiz Status
- Valid values: `started`, `submitted`, `paid`

---

## 📝 Example Requests

### Using curl

```bash
# Get topics
curl https://api.miniquiz.app/api/quiz/topics

# Start quiz
curl -X POST https://api.miniquiz.app/api/quiz/start \
  -H "Content-Type: application/json" \
  -d '{
    "playerAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    "topic": "blockchain"
  }'

# Submit quiz
curl -X POST https://api.miniquiz.app/api/quiz/submit \
  -H "Content-Type: application/json" \
  -d '{
    "quizId": "550e8400-e29b-41d4-a716-446655440000",
    "playerAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    "answers": [0, 2, 1, 3, 0]
  }'

# Get profile
curl https://api.miniquiz.app/api/profile/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb

# Get leaderboard
curl https://api.miniquiz.app/api/leaderboard?limit=10

# Admin: Add question
curl -X POST https://api.miniquiz.app/api/admin/questions \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your_api_key" \
  -d '{
    "topic": "blockchain",
    "question": "What is a blockchain?",
    "options": ["Answer 1", "Answer 2", "Answer 3", "Answer 4"],
    "correct_answer": 0,
    "difficulty": "easy"
  }'
```

### Using JavaScript (fetch)

```javascript
// Start quiz
const response = await fetch('https://api.miniquiz.app/api/quiz/start', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    playerAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    topic: 'blockchain',
  }),
});

const data = await response.json();
console.log(data);
```

---

## 🔗 Related Documentation

- [Deployment Guide](./deployment.md)
- [Architecture Overview](./architecture.md)
- [Smart Contract Documentation](../contracts/README.md)

---

## 📞 Support

For API issues or questions:
- GitHub Issues
- Celo Discord
- Team Contact

---

**Built with ❤️ on Celo** 🌱
