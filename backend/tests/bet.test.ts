import request from 'supertest';
import { app } from '../src/index';
import { prisma } from '../src/lib/prisma';
import { BetSide, MatchStatus } from '@prisma/client';

describe('Bet API', () => {
  let matchId: string;

  beforeAll(async () => {
    // Create a mock match
    const match = await prisma.match.create({
      data: {
        teamA: 'Team A',
        teamB: 'Team B',
        startTime: new Date(),
        status: MatchStatus.UPCOMING,
        teamAOdds: 2.0,
        teamBOdds: 2.0,
      },
    });
    matchId = match.id;
  });

  afterAll(async () => {
    await prisma.bet.deleteMany();
    await prisma.match.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it('should place a bet successfully', async () => {
    const res = await request(app)
      .post('/api/bets')
      .send({
        matchId,
        side: BetSide.TEAM_A,
        amountInit: 10,
        txHash: 'mock-tx-hash-123456',
        userAddress: 'init1useraddress',
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.amountInit).toBe(10);
    // 10 * 2.0 * 0.98 = 19.6
    expect(res.body.potentialWin).toBeCloseTo(19.6);

    const updatedMatch = await prisma.match.findUnique({ where: { id: matchId } });
    expect(updatedMatch?.teamAPool).toBe(10);
    expect(updatedMatch?.totalPoolInit).toBe(10);
  });

  it('should return 400 for invalid amount', async () => {
    const res = await request(app)
      .post('/api/bets')
      .send({
        matchId,
        side: BetSide.TEAM_A,
        amountInit: 0.01,
        txHash: 'mock-tx-hash-123456',
        userAddress: 'init1useraddress',
      });

    expect(res.status).toBe(400);
  });
});
