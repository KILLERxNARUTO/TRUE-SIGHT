import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';
import { errorHandler } from './middlewares/errorHandler';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { swaggerOptions } from './models/swagger';
import { apiLimiter } from './middlewares/rateLimiter';
import bodyParser from 'body-parser';

const app = express();

app.use(helmet());
app.use(cors());

// Stripe webhook needs raw body, so add a conditional raw parser for that path
app.use('/api/v1/payments/webhook', bodyParser.raw({ type: '*/*' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

const swaggerSpec = swaggerJsdoc(swaggerOptions as any);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/v1', routes);

app.use(errorHandler);

export default app;