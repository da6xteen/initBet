#!/bin/bash
set -e
echo "=== InitBet Local Demo Setup ==="
echo "1. Starting services..."
docker-compose up -d postgres redis
sleep 3
echo "2. Backend setup..."
cd backend && npm ci
npx prisma migrate deploy
npx prisma generate
npm run db:seed
echo "3. Frontend setup..."
cd ../frontend && npm ci --legacy-peer-deps
echo ""
echo "=== Setup complete! ==="
echo "Start backend: cd backend && npm run dev"
echo "Start frontend: cd frontend && npm run dev"
echo "Backend: http://localhost:3001"
echo "Frontend: http://localhost:3000"
