import { prisma } from '../lib/prisma';
import { mockMatchService } from './matchService';
import { betService } from './betService';
import { MatchStatus } from '@prisma/client';

class OracleService {
  private interval: NodeJS.Timeout | null = null;

  start(intervalMs: number = 60000) {
    console.log(`Starting OracleService with interval: ${intervalMs}ms`);
    this.interval = setInterval(() => this.tick(), intervalMs);
    // Initial tick
    this.tick();
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  async tick() {
    try {
      console.log('Oracle tick starting...');

      // 1. Move UPCOMING matches past startTime to LIVE
      const now = new Date();
      const upcomingToLive = await prisma.match.findMany({
        where: {
          status: MatchStatus.UPCOMING,
          startTime: { lte: now },
        },
      });

      for (const match of upcomingToLive) {
        await mockMatchService.startMatch(match.id);
        await prisma.oracleLog.create({
          data: {
            matchId: match.id,
            action: 'START_MATCH',
            result: { status: 'LIVE' },
          },
        });
        console.log(`Match ${match.id} moved to LIVE`);
      }

      // 2. Resolve LIVE matches that have been live > 5 minutes
      // Since we don't track when it went live exactly in a separate field,
      // we can use startTime + 5 minutes as a proxy if it's already LIVE.
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60000);
      const liveToResolve = await prisma.match.findMany({
        where: {
          status: MatchStatus.LIVE,
          startTime: { lte: fiveMinutesAgo },
        },
      });

      for (const match of liveToResolve) {
        const result = await mockMatchService.resolveMatch(match.id);

        // Process payouts for all bets on this match
        const payoutStats = await betService.processPayouts(match.id);

        await prisma.oracleLog.create({
          data: {
            matchId: match.id,
            action: 'RESOLVE_MATCH',
            result: {
              ...result,
              payouts: payoutStats,
            } as any,
          },
        });
        console.log(`Match ${match.id} RESOLVED with winner ${result.winner}. Payouts processed: ${payoutStats.winnersCount} winners, ${payoutStats.losersCount} losers.`);
      }

      // 3. Generate a new match if fewer than 3 active matches exist
      const activeMatches = await mockMatchService.getActiveMatches();
      if (activeMatches.length < 3) {
        const newMatch = await mockMatchService.generateMatch();
        await prisma.oracleLog.create({
          data: {
            matchId: newMatch.id,
            action: 'GENERATE_MATCH',
            result: { teamA: newMatch.teamA, teamB: newMatch.teamB },
          },
        });
        console.log(`Generated new match: ${newMatch.teamA} vs ${newMatch.teamB}`);
      }

      console.log('Oracle tick completed.');
    } catch (error) {
      console.error('Oracle tick failed:', error);
      // Oracle must never crash the server, so we just log the error
    }
  }
}

export const oracleService = new OracleService();
