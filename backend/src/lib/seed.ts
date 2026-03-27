import { prisma } from './prisma';
import { MatchStatus, BetSide } from '@prisma/client';

async function main() {
  console.log('Seeding database...');

  try {
    const now = new Date();

    // Match 1: Team Spirit vs OG, status UPCOMING, startTime = now + 10 minutes
    const match1 = await prisma.match.upsert({
      where: { externalId: 'spirit-og' },
      update: {},
      create: {
        externalId: 'spirit-og',
        teamA: 'Team Spirit',
        teamB: 'OG',
        status: MatchStatus.UPCOMING,
        startTime: new Date(now.getTime() + 10 * 60 * 1000),
        tournament: 'Dota 2 Major',
      },
    });
    console.log(`Created/Updated match: ${match1.teamA} vs ${match1.teamB}`);

    // Match 2: Liquid vs EG, status LIVE, startTime = now - 5 minutes
    const match2 = await prisma.match.upsert({
      where: { externalId: 'liquid-eg' },
      update: {},
      create: {
        externalId: 'liquid-eg',
        teamA: 'Liquid',
        teamB: 'EG',
        status: MatchStatus.LIVE,
        startTime: new Date(now.getTime() - 5 * 60 * 1000),
        tournament: 'Dota 2 Major',
      },
    });
    console.log(`Created/Updated match: ${match2.teamA} vs ${match2.teamB}`);

    // Match 3: PSG.LGD vs Secret, status RESOLVED, winner TEAM_A, startTime = now - 2 hours
    const match3 = await prisma.match.upsert({
      where: { externalId: 'psg-secret' },
      update: {},
      create: {
        externalId: 'psg-secret',
        teamA: 'PSG.LGD',
        teamB: 'Secret',
        status: MatchStatus.RESOLVED,
        winner: BetSide.TEAM_A,
        startTime: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() - 1 * 60 * 60 * 1000),
        tournament: 'Dota 2 Major',
      },
    });
    console.log(`Created/Updated match: ${match3.teamA} vs ${match3.teamB}`);

    console.log('Seeding completed successfully.');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}
