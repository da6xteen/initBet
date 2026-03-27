import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { BetStatus } from '@prisma/client';

const router = Router();

const registerSchema = z.object({
  address: z.string().min(10),
  initUsername: z.string().regex(/^[a-z0-9.]+\.init$/).optional(),
});

router.get('/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const user = await prisma.user.findUnique({
      where: { address },
    });

    if (!user) {
      return res.json({
        address,
        totalBets: 0,
        profitInit: 0,
        exists: false,
      });
    }

    res.json({
      ...user,
      exists: true,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { address, initUsername } = registerSchema.parse(req.body);

    const user = await prisma.user.upsert({
      where: { address },
      update: {
        initUsername: initUsername || undefined,
      },
      create: {
        address,
        initUsername,
      },
    });

    res.json(user);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(400).json({ error: error.message });
  }
});

router.get('/:address/stats', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const user = await prisma.user.findUnique({
      where: { address },
      include: {
        bets: {
          where: { status: BetStatus.WON },
          orderBy: { potentialWin: 'desc' },
          take: 1,
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const winRate = user.totalBets > 0 ? (user.totalWon / user.totalBets) * 100 : 0;
    const biggestWin = user.bets.length > 0 ? user.bets[0].potentialWin : 0;

    res.json({
      totalBets: user.totalBets,
      totalWon: user.totalWon,
      totalLost: user.totalLost,
      profitInit: user.profitInit,
      winRate,
      biggestWin,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
