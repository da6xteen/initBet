import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import healthRouter from './routes/health';
import matchesRouter from './routes/matches';
import betsRouter from './routes/bets';
import leaderboardRouter from './routes/leaderboard';
import usersRouter from './routes/users';
import { oracleService } from './services/oracleService';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
});

app.use(limiter);

app.use('/health', healthRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/bets', betsRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api/users', usersRouter);

app.listen(config.PORT, () => {
  console.log(`Backend listening at http://localhost:${config.PORT}`);
  oracleService.start(config.MATCH_RESOLVE_INTERVAL_MS);
});

export default app;
