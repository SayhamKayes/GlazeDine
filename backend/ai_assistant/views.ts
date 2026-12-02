import { Router, type Request, type Response } from 'express';
import { sanitizeText } from '../core/validation';
import { askCulinaryAssistant } from './service';

export const aiAssistantRouter = Router();

aiAssistantRouter.post('/chat', async (req: Request, res: Response) => {
  const message = sanitizeText(
    (req.body as { message?: unknown } | undefined)?.message,
    500
  );
  if (!message) {
    res.status(400).json({ error: 'Please enter a question for the chef concierge.' });
    return;
  }

  try {
    const result = await askCulinaryAssistant(message);
    res.json(result);
  } catch (err) {
    const detail =
      err instanceof Error ? err.message : 'Unable to reach the culinary assistant.';
    res.status(503).json({ error: detail });
  }
});
