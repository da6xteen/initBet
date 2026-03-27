import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { mockMatchService } from '../services/matchService';
import { MatchStatus } from '@prisma/client';
import { config } from '../config';

const router = Router();

// GET /api/matches
// Query params: ?status=LIVE|UPCOMING|RESOLVED&limit=20&offset=0
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, limit = '20', offset = '0' } = req.query;

    const where: any = {};
    if (status) {
      where.status = status as MatchStatus;
    } else {
      where.status = {
        in: [MatchStatus.LIVE, MatchStatus.UPCOMING],
      };
    }

    const matches = await prisma.match.findMany({
      where,
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      orderBy: {
        startTime: 'asc',
      },
      include: {
        _count: {
          select: { bets: true },
        },
      },
    });

    res.json(matches);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// GET /api/matches/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const match = await mockMatchService.getMatchById(req.params.id);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json(match);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch match' });
  }
});

// GET /api/matches/:id/odds
router.get('/:id/odds', async (req: Request, res: Response) => {
  try {
    const match = await prisma.match.findUnique({
      where: { id: req.params.id },
    });

    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }

    const totalPool = match.totalPoolInit;
    const teamAPool = match.teamAPool;
    const teamBPool = match.teamBPool;

    const teamAOdds = teamAPool > 0 ? totalPool / teamAPool : match.teamAOdds;
    const teamBOdds = teamBPool > 0 ? totalPool / teamBPool : match.teamBOdds;

    res.json({
      matchId: match.id,
      teamAOdds: Math.round(teamAOdds * 100) / 100,
      teamBOdds: Math.round(teamBOdds * 100) / 100,
      totalPoolInit: match.totalPoolInit,
      teamAPool: match.teamAPool,
      teamBPool: match.teamBPool,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch odds' });
  }
});

// POST /api/matches/generate (admin only)
router.post('/generate', async (req: Request, res: Response) => {
  const adminAddress = req.headers['admin-address'];

  if (!config.ADMIN_ADDRESS || adminAddress !== config.ADMIN_ADDRESS) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  try {
    const match = await mockMatchService.generateMatch();
    res.status(201).json(match);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate match' });
  }
});

export default router;
