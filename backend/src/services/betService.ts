import { prisma } from '../lib/prisma';
import { MatchStatus, BetSide, BetStatus } from '@prisma/client';

class BetService {
  async placeBet(params: {
    userAddress: string;
    matchId: string;
    side: BetSide;
    amountInit: number;
    txHash: string;
  }) {
    const { userAddress, matchId, side, amountInit, txHash } = params;

    return await prisma.$transaction(async (tx) => {
      // 1. Validate match exists and is UPCOMING or LIVE
      const match = await tx.match.findUnique({
        where: { id: matchId },
      });

      if (!match) {
        throw new Error('Match not found');
      }

      if (match.status !== MatchStatus.UPCOMING && match.status !== MatchStatus.LIVE) {
        throw new Error(`Cannot place bet on match with status ${match.status}`);
      }

      // 3. Upsert User record by address
      const user = await tx.user.upsert({
        where: { address: userAddress },
        update: {
          totalBets: { increment: 1 },
        },
        create: {
          address: userAddress,
          totalBets: 1,
        },
      });

      // 4. Calculate potentialWin = amountInit * currentOdds * 0.98 (2% fee)
      const currentOdds = side === BetSide.TEAM_A ? match.teamAOdds : match.teamBOdds;
      const potentialWin = amountInit * currentOdds * 0.98;

      // 5. Create Bet record
      const bet = await tx.bet.create({
        data: {
          userId: user.id,
          matchId,
          side,
          amountInit,
          potentialWin,
          txHash,
          status: BetStatus.PENDING,
        },
      });

      // 6 & 7. Update Match pools and totalPoolInit
      await tx.match.update({
        where: { id: matchId },
        data: {
          teamAPool: side === BetSide.TEAM_A ? { increment: amountInit } : undefined,
          teamBPool: side === BetSide.TEAM_B ? { increment: amountInit } : undefined,
          totalPoolInit: { increment: amountInit },
        },
      });

      return bet;
    });
  }

  async processPayouts(matchId: string) {
    const match = await prisma.match.findUnique({
      where: { id: matchId },
    });

    if (!match || match.status !== MatchStatus.RESOLVED || !match.winner) {
      throw new Error('Match must be RESOLVED with a winner to process payouts');
    }

    const bets = await prisma.bet.findMany({
      where: {
        matchId,
        status: BetStatus.PENDING,
      },
    });

    const finalOdds = match.winner === BetSide.TEAM_A ? match.teamAOdds : match.teamBOdds;

    const result = await prisma.$transaction(async (tx) => {
      let totalPayout = 0;
      let totalFees = 0;
      let winnersCount = 0;
      let losersCount = 0;

      for (const bet of bets) {
        if (bet.side === match.winner) {
          // Winner
          const payout = bet.amountInit * finalOdds * 0.98;
          const fee = bet.amountInit * finalOdds * 0.02;
          const profit = payout - bet.amountInit;

          await tx.bet.update({
            where: { id: bet.id },
            data: {
              status: BetStatus.WON,
              resolvedAt: new Date(),
            },
          });

          await tx.user.update({
            where: { id: bet.userId },
            data: {
              totalWon: { increment: 1 },
              profitInit: { increment: profit },
            },
          });

          totalPayout += payout;
          totalFees += fee;
          winnersCount++;
        } else {
          // Loser
          await tx.bet.update({
            where: { id: bet.id },
            data: {
              status: BetStatus.LOST,
              resolvedAt: new Date(),
            },
          });

          await tx.user.update({
            where: { id: bet.userId },
            data: {
              totalLost: { increment: 1 },
              profitInit: { decrement: bet.amountInit },
            },
          });

          losersCount++;
        }
      }

      return {
        winnersCount,
        losersCount,
        totalPayout,
        totalFees,
      };
    });

    return {
      matchId,
      ...result,
    };
  }

  async getUserBets(userAddress: string, limit: number = 20, status?: BetStatus) {
    return await prisma.bet.findMany({
      where: {
        user: { address: userAddress },
        status: status || undefined,
      },
      include: {
        match: true,
      },
      orderBy: {
        placedAt: 'desc',
      },
      take: limit,
    });
  }

  async getMatchBets(matchId: string) {
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        _count: {
          select: {
            bets: true,
          },
        },
      },
    });

    if (!match) throw new Error('Match not found');

    const teamABets = await prisma.bet.count({
      where: { matchId, side: BetSide.TEAM_A },
    });

    const teamBBets = await prisma.bet.count({
      where: { matchId, side: BetSide.TEAM_B },
    });

    return {
      teamA: teamABets,
      teamB: teamBBets,
      teamAPool: match.teamAPool,
      teamBPool: match.teamBPool,
    };
  }
}

export const betService = new BetService();
