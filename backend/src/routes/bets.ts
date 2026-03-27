import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { betService } from '../services/betService';
import { BetStatus, BetSide } from '@prisma/client';

const router = Router();

const placeBetSchema = z.object({
  matchId: z.string().uuid(),
  side: z.nativeEnum(BetSide),
  amountInit: z.number().min(0.1).max(10000),
  txHash: z.string().min(10),
  userAddress: z.string().min(10),
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const validatedData = placeBetSchema.parse(req.body);
    const bet = await betService.placeBet(validatedData);
    res.status(201).json(bet);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(400).json({ error: error.message });
  }
});

router.get('/user/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const { status, limit } = req.query;

    const bets = await betService.getUserBets(
      address,
      limit ? parseInt(limit as string) : 20,
      status ? (status as BetStatus) : undefined
    );

    res.json(bets);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/match/:matchId', async (req: Request, res: Response) => {
  try {
    const { matchId } = req.params;
    const distribution = await betService.getMatchBets(matchId);
    res.json(distribution);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
