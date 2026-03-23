import 'dotenv/config';

import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import './db';
import authRouter from './routes/auth';
import barcodeRouter from './routes/barcode';
import historyRouter from './routes/history';
import identifyRouter from './routes/identify';
import listingRouter from './routes/listing';
import pricingRouter from './routes/pricing';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';

app.use(
  cors({
    credentials: true,
    origin: frontendUrl,
  }),
);
app.use(helmet());
app.use(express.json({ limit: '12mb' }));

app.get('/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/auth', authRouter);
app.use('/api/barcode', barcodeRouter);
app.use('/api/history', historyRouter);
app.use('/api/identify', identifyRouter);
app.use('/api/list', listingRouter);
app.use('/api/pricing', pricingRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`SnapList backend listening on http://localhost:${port}`);
});
