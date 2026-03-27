#!/bin/bash
BASE=${1:-http://localhost:3001}
echo "=== InitBet Judge Demo ==="
echo ""
echo "--- Health ---"
curl -s $BASE/health | python3 -m json.tool
echo ""
echo "--- Live Matches ---"
curl -s "$BASE/api/matches?status=LIVE" | python3 -m json.tool
echo ""
echo "--- Leaderboard ---"
curl -s "$BASE/api/leaderboard?limit=5" | python3 -m json.tool
echo ""
echo "--- Place a test bet ---"
MATCH_ID=$(curl -s "$BASE/api/matches?status=LIVE" | python3 -c "import sys,json; data=json.load(sys.stdin); print(data[0]['id'] if data else '')" 2>/dev/null)
if [ -n "$MATCH_ID" ]; then
  curl -s -X POST $BASE/api/bets \
    -H "Content-Type: application/json" \
    -d "{\"matchId\":\"$MATCH_ID\",\"side\":\"TEAM_A\",\"amountInit\":10,\"txHash\":\"demo_$(date +%s)\",\"userAddress\":\"init1judge000000000000000000000000000000\"}" \
    | python3 -m json.tool
fi
echo ""
echo "=== Demo complete. Run: npm test for full verification ==="
