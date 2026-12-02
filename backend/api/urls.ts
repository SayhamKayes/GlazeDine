import { Router } from 'express';
import { aiAssistantRouter } from '../ai_assistant/views';
import { requireAdmin } from '../core/auth';
import { subscribeEvents } from '../core/events';
import { couriersRouter } from '../couriers/views';
import { orderRouter } from '../order/views';
import { productsRouter } from '../products/views';
import { usersRouter } from '../users/views';
import {
  bootstrapAdmin,
  getAdminOverview,
  getAuthStatus,
  getHealth,
  getSettings,
  loginAdmin,
  updateSettings,
} from './views';

export const apiRouter = Router();

apiRouter.get('/health', getHealth);
apiRouter.get('/events', subscribeEvents);

apiRouter.get('/auth/status', getAuthStatus);
apiRouter.post('/auth/bootstrap', bootstrapAdmin);
apiRouter.post('/auth/login', loginAdmin);

apiRouter.get('/settings', getSettings);
apiRouter.put('/settings', requireAdmin, updateSettings);

apiRouter.get('/overview', requireAdmin, getAdminOverview);

apiRouter.use('/products', productsRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/couriers', couriersRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/ai-assistant', aiAssistantRouter);
