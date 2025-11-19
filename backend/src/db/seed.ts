import { getDatabase } from './setup';
import { v4 as uuidv4 } from 'uuid';

/**
 * Seed database with sample quiz questions
 */
function seedQuestions() {
  const db = getDatabase();

  const questions = [
    // Blockchain Topic
    {
      id: uuidv4(),
      topic: 'blockchain',
      question: 'What is a blockchain?',
      options: JSON.stringify([
        'A distributed ledger technology',
        'A type of cryptocurrency',
        'A mining algorithm',
        'A wallet application'
      ]),
      correct_answer: 0,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'blockchain',
      question: 'What consensus mechanism does Celo use?',
      options: JSON.stringify([
        'Proof of Work',
        'Proof of Stake',
        'Delegated Proof of Stake',
        'Proof of Authority'
      ]),
      correct_answer: 1,
      difficulty: 'medium'
    },
    {
      id: uuidv4(),
      topic: 'blockchain',
      question: 'What is a smart contract?',
      options: JSON.stringify([
        'A legal document',
        'Self-executing code on blockchain',
        'A trading algorithm',
        'A wallet contract'
      ]),
      correct_answer: 1,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'blockchain',
      question: 'What does cUSD stand for?',
      options: JSON.stringify([
        'Crypto US Dollar',
        'Celo US Dollar',
        'Consensus USD',
        'Central USD'
      ]),
      correct_answer: 1,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'blockchain',
      question: 'What is gas in blockchain transactions?',
      options: JSON.stringify([
        'Cryptocurrency fuel',
        'Transaction fee',
        'Mining reward',
        'Block size'
      ]),
      correct_answer: 1,
      difficulty: 'medium'
    },
    {
      id: uuidv4(),
      topic: 'blockchain',
      question: 'What is a wallet address?',
      options: JSON.stringify([
        'Physical location',
        'Email address',
        'Unique identifier for blockchain account',
        'Website URL'
      ]),
      correct_answer: 2,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'blockchain',
      question: 'What makes blockchain immutable?',
      options: JSON.stringify([
        'Strong passwords',
        'Cryptographic hashing and consensus',
        'Government regulation',
        'Antivirus software'
      ]),
      correct_answer: 1,
      difficulty: 'medium'
    },

    // DeFi Topic
    {
      id: uuidv4(),
      topic: 'defi',
      question: 'What does DeFi stand for?',
      options: JSON.stringify([
        'Definite Finance',
        'Decentralized Finance',
        'Digital Finance',
        'Deferred Finance'
      ]),
      correct_answer: 1,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'defi',
      question: 'What is a liquidity pool?',
      options: JSON.stringify([
        'A swimming pool for miners',
        'Collection of funds locked in a smart contract',
        'A type of cryptocurrency',
        'A trading platform'
      ]),
      correct_answer: 1,
      difficulty: 'medium'
    },
    {
      id: uuidv4(),
      topic: 'defi',
      question: 'What is yield farming?',
      options: JSON.stringify([
        'Agricultural blockchain use',
        'Mining cryptocurrency',
        'Earning rewards by providing liquidity',
        'Trading NFTs'
      ]),
      correct_answer: 2,
      difficulty: 'medium'
    },
    {
      id: uuidv4(),
      topic: 'defi',
      question: 'What is a stablecoin?',
      options: JSON.stringify([
        'Cryptocurrency with stable price',
        'Non-volatile stock',
        'Fixed deposit',
        'Savings account'
      ]),
      correct_answer: 0,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'defi',
      question: 'What is an AMM?',
      options: JSON.stringify([
        'Automated Market Maker',
        'Asset Management Module',
        'Advanced Mining Mechanism',
        'Algorithmic Money Manager'
      ]),
      correct_answer: 0,
      difficulty: 'hard'
    },

    // Celo Topic
    {
      id: uuidv4(),
      topic: 'celo',
      question: 'What is MiniPay?',
      options: JSON.stringify([
        'A payment card',
        'Mobile wallet for Celo',
        'Mining software',
        'Exchange platform'
      ]),
      correct_answer: 1,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'celo',
      question: 'What is Celo\'s mission?',
      options: JSON.stringify([
        'Replace all banks',
        'Build financial system for mobile users',
        'Create new internet',
        'Mine more Bitcoin'
      ]),
      correct_answer: 1,
      difficulty: 'medium'
    },
    {
      id: uuidv4(),
      topic: 'celo',
      question: 'Which network is Celo Alfajores?',
      options: JSON.stringify([
        'Mainnet',
        'Testnet',
        'Private network',
        'Layer 2'
      ]),
      correct_answer: 1,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'celo',
      question: 'What is unique about Celo addresses?',
      options: JSON.stringify([
        'They are shorter',
        'They use phone numbers',
        'They never expire',
        'They are encrypted'
      ]),
      correct_answer: 1,
      difficulty: 'medium'
    },
    {
      id: uuidv4(),
      topic: 'celo',
      question: 'What programming language are Celo smart contracts written in?',
      options: JSON.stringify([
        'JavaScript',
        'Python',
        'Solidity',
        'Rust'
      ]),
      correct_answer: 2,
      difficulty: 'easy'
    },

    // Web3 Topic
    {
      id: uuidv4(),
      topic: 'web3',
      question: 'What is Web3?',
      options: JSON.stringify([
        'Version 3 of websites',
        'Decentralized internet',
        'New browser',
        'Social media platform'
      ]),
      correct_answer: 1,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'web3',
      question: 'What is a dApp?',
      options: JSON.stringify([
        'Desktop Application',
        'Decentralized Application',
        'Download App',
        'Data Application'
      ]),
      correct_answer: 1,
      difficulty: 'easy'
    },
    {
      id: uuidv4(),
      topic: 'web3',
      question: 'What does "trustless" mean in Web3?',
      options: JSON.stringify([
        'Nobody can be trusted',
        'No intermediary needed',
        'Untrustworthy platform',
        'Requires verification'
      ]),
      correct_answer: 1,
      difficulty: 'medium'
    },
    {
      id: uuidv4(),
      topic: 'web3',
      question: 'What is an NFT?',
      options: JSON.stringify([
        'New Financial Token',
        'Non-Fungible Token',
        'Network File Transfer',
        'Notable Funding Tool'
      ]),
      correct_answer: 1,
      difficulty: 'easy'
    },
  ];

  const insert = db.prepare(`
    INSERT OR REPLACE INTO questions (id, topic, question, options, correct_answer, difficulty)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((questions) => {
    for (const q of questions) {
      insert.run(q.id, q.topic, q.question, q.options, q.correct_answer, q.difficulty);
    }
  });

  insertMany(questions);
  console.log(`✅ Seeded ${questions.length} questions`);
}

/**
 * Main seed function
 */
function seed() {
  console.log('🌱 Seeding database...');
  seedQuestions();
  console.log('✨ Seeding complete!');
}

// Run seed if called directly
if (require.main === module) {
  seed();
}

export { seed };
