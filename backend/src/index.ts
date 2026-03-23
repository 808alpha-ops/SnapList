import 'dotenv/config';

import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { config } from './config';
import './db';
import authRouter from './routes/auth';
import barcodeRouter from './routes/barcode';
import historyRouter from './routes/history';
import identifyRouter from './routes/identify';
import listingRouter from './routes/listing';
import pricingRouter from './routes/pricing';
import searchRouter from './routes/search';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

const app = express();

app.use(
  cors({
    credentials: true,
    origin: config.frontendUrl,
  }),
);
app.use(helmet());
app.use(express.json({ limit: '12mb' }));
app.use(requestLogger);

app.get('/health', (_request, response) => {
  response.json({
    aiProvider: config.ai.provider,
    status: 'ok',
  });
});

app.get('/api/ai/status', (_request, response) => {
  response.json({
    provider: config.ai.provider,
  });
});

app.use('/auth', authRouter);
app.use('/api/barcode', barcodeRouter);
app.use('/api/history', historyRouter);
app.use('/api/identify', identifyRouter);
app.use('/api/list', listingRouter);
app.use('/api/pricing', pricingRouter);
app.use('/api/search', searchRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`SnapList backend listening on http://localhost:${config.port}`);
});
