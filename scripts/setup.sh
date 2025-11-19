#!/bin/bash

# MiniQuiz Setup Script
# This script helps you set up the project quickly

set -e

echo "🎮 MiniQuiz Setup Script"
echo "========================"
echo ""

# Check for required tools
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js >= 18.0.0"
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Installing pnpm..."
    npm install -g pnpm
fi

echo "✅ Prerequisites met!"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install
echo "✅ Dependencies installed!"
echo ""

# Setup environment files
echo "🔧 Setting up environment files..."

# Contracts .env
if [ ! -f contracts/.env ]; then
    cp contracts/.env.example contracts/.env
    echo "✅ Created contracts/.env (please edit with your values)"
else
    echo "ℹ️  contracts/.env already exists"
fi

# Backend .env
if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env (please edit with your values)"
else
    echo "ℹ️  backend/.env already exists"
fi

# Frontend .env
if [ ! -f frontend/.env ]; then
    cp frontend/.env.example frontend/.env
    echo "✅ Created frontend/.env (please edit with your values)"
else
    echo "ℹ️  frontend/.env already exists"
fi

# Relayer .env
if [ ! -f relayer/.env ]; then
    cp relayer/.env.example relayer/.env
    echo "✅ Created relayer/.env (please edit with your values)"
else
    echo "ℹ️  relayer/.env already exists"
fi

echo ""

# Setup database
echo "🗄️  Setting up database..."
cd backend
pnpm db:setup
echo "✅ Database initialized!"
echo ""

echo "🌱 Seeding quiz questions..."
pnpm db:seed
echo "✅ Questions seeded!"
echo ""

cd ..

# Done
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Edit .env files in each directory with your values"
echo "2. Deploy smart contracts:"
echo "   cd contracts && pnpm deploy"
echo "3. Start development:"
echo "   pnpm dev"
echo ""
echo "📚 Read the documentation:"
echo "   - README.md - Overview and quick start"
echo "   - docs/deployment.md - Deployment guide"
echo "   - docs/api-reference.md - API documentation"
echo ""
echo "🎉 Happy coding!"
