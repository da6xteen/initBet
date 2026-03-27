import { prisma } from '../lib/prisma';
import { MatchStatus, BetSide } from '@prisma/client';

const DOTA2_TEAMS = [
  'Team Spirit', 'OG', 'Team Liquid', 'Evil Geniuses',
  'PSG.LGD', 'Team Secret', 'Natus Vincere', 'Virtus.pro',
  'Tundra Esports', 'Gaimin Gladiators'
];

const TOURNAMENTS = [
  'ESL One 2026', 'DreamLeague S25', 'Bali Major 2026',
  'PGL Wallachia S3', 'BetBoom Dacha 2026'
];

export class MockMatchService {
  async generateMatch() {
    const teamA = DOTA2_TEAMS[Math.floor(Math.random() * DOTA2_TEAMS.length)];
    let teamB = DOTA2_TEAMS[Math.floor(Math.random() * DOTA2_TEAMS.length)];
    while (teamB === teamA) {
      teamB = DOTA2_TEAMS[Math.floor(Math.random() * DOTA2_TEAMS.length)];
    }

    const tournament = TOURNAMENTS[Math.floor(Math.random() * TOURNAMENTS.length)];
    const startTime = new Date(Date.now() + (Math.floor(Math.random() * 8) + 2) * 60000);

    // teamAOdds * teamBOdds ~ 3.8
    // Let's pick a random odds for team A between 1.5 and 2.5
    const teamAOdds = Math.round((Math.random() * 1.0 + 1.5) * 100) / 100;
    const teamBOdds = Math.round((3.8 / teamAOdds) * 100) / 100;

    const match = await prisma.match.create({
      data: {
        teamA,
        teamB,
        tournament,
        startTime,
        teamAOdds,
        teamBOdds,
        status: MatchStatus.UPCOMING,
      },
    });

    return match;
  }

  async startMatch(matchId: string) {
    return await prisma.match.update({
      where: { id: matchId },
      data: { status: MatchStatus.LIVE },
    });
  }

  async resolveMatch(matchId: string) {
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        _count: {
          select: { bets: true }
        }
      }
    });

    if (!match) throw new Error('Match not found');

    const winner = Math.random() > 0.5 ? BetSide.TEAM_A : BetSide.TEAM_B;

    // Recalculate final odds based on actual pool sizes
    // Current odds = Total Pool / Team Pool
    // If pool is 0, use default/initial odds
    const totalPool = match.totalPoolInit;
    const teamAPool = match.teamAPool;
    const teamBPool = match.teamBPool;

    const finalTeamAOdds = teamAPool > 0 ? totalPool / teamAPool : match.teamAOdds;
    const finalTeamBOdds = teamBPool > 0 ? totalPool / teamBPool : match.teamBOdds;

    const updatedMatch = await prisma.match.update({
      where: { id: matchId },
      data: {
        status: MatchStatus.RESOLVED,
        winner,
        endTime: new Date(),
        teamAOdds: Math.round(finalTeamAOdds * 100) / 100,
        teamBOdds: Math.round(finalTeamBOdds * 100) / 100,
      },
    });

    return {
      matchId: updatedMatch.id,
      winner: updatedMatch.winner,
      teamAPool: updatedMatch.teamAPool,
      teamBPool: updatedMatch.teamBPool,
    };
  }

  async getActiveMatches() {
    return await prisma.match.findMany({
      where: {
        status: {
          in: [MatchStatus.UPCOMING, MatchStatus.LIVE],
        },
      },
      orderBy: {
        startTime: 'asc',
      },
      include: {
        _count: {
          select: { bets: true },
        },
      },
    });
  }

  async getMatchById(id: string) {
    return await prisma.match.findUnique({
      where: { id },
      include: {
        _count: {
          select: { bets: true },
        },
      },
    });
  }
}

export const mockMatchService = new MockMatchService();
