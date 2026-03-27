import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { redisService } from '../services/redisService';
import { BetStatus } from '@prisma/client';

const router = Router();

router.get('/stats', async (req: Request, res: Response) => {
  try {
    const stats = await prisma.bet.aggregate({
      _count: {
        id: true,
      },
      _sum: {
        amountInit: true,
      },
    });

    res.json({
      totalBets: stats._count.id || 0,
      totalWagered: stats._sum.amountInit || 0,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    const period = (req.query.period as string) || 'alltime';

    const cacheKey = `leaderboard:${period}:${limit}:${offset}`;
    const cachedData = await redisService.get(cacheKey);

    if (cachedData) {
      return res.json(JSON.parse(cachedData));
    }

    let users;

    if (period === 'alltime') {
      users = await prisma.user.findMany({
        orderBy: { profitInit: 'desc' },
        take: limit,
        skip: offset,
      });
    } else {
      const now = new Date();
      const startTime = new Date();
      if (period === 'week') {
        startTime.setDate(now.getDate() - 7);
      } else if (period === 'month') {
        startTime.setMonth(now.getMonth() - 1);
      }

      // For period-based, we need to aggregate profits from bets placed in that period
      // This is a bit more complex. Let's use a raw query or manual aggregation.
      // Given Prisma's limitations with complex aggregations in findMany, we'll use a raw query.
      users = await prisma.$queryRaw`
        SELECT
          u.address,
          u."initUsername",
          COUNT(b.id)::int as "totalBets",
          COUNT(CASE WHEN b.status = 'WON' THEN 1 END)::int as "totalWon",
          COUNT(CASE WHEN b.status = 'LOST' THEN 1 END)::int as "totalLost",
          SUM(CASE
            WHEN b.status = 'WON' THEN (b."potentialWin" - b."amountInit")
            WHEN b.status = 'LOST' THEN -b."amountInit"
            ELSE 0
          END)::float as "profitInit"
        FROM "User" u
        JOIN "Bet" b ON u.id = b."userId"
        WHERE b."placedAt" >= ${startTime}
        GROUP BY u.id
        ORDER BY "profitInit" DESC
        LIMIT ${limit}
        OFFSET ${offset}
      `;
    }

    const leaderboard = (users as any[]).map((u, index) => ({
      rank: offset + index + 1,
      address: u.address,
      initUsername: u.initUsername,
      totalBets: u.totalBets,
      totalWon: u.totalWon,
      totalLost: u.totalLost,
      profitInit: u.profitInit,
    }));

    await redisService.set(cacheKey, JSON.stringify(leaderboard), 60);

    res.json(leaderboard);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/user/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const user = await prisma.user.findUnique({
      where: { address },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const higherProfitCount = await prisma.user.count({
      where: {
        profitInit: {
          gt: user.profitInit,
        },
      },
    });

    res.json({
      rank: higherProfitCount + 1,
      address: user.address,
      initUsername: user.initUsername,
      totalBets: user.totalBets,
      totalWon: user.totalWon,
      totalLost: user.totalLost,
      profitInit: user.profitInit,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
