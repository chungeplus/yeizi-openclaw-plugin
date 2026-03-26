import { Router } from 'express';
import type { Request, Response } from 'express';
import { AuthRequestSchema } from '../types/index.js';
import { authenticate } from '../services/auth.js';

const router = Router();

/**
 * POST /api/auth/token
 * 获取访问令牌
 */
router.post('/token', (req: Request, res: Response) => {
  try {
    const parseResult = AuthRequestSchema.safeParse(req.body);

    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid request body',
        code: 400,
      });
    }

    const authRequest = parseResult.data;
    const authResponse = authenticate(authRequest);

    if (!authResponse) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 401,
      });
    }

    return res.json(authResponse);
  } catch (error) {
    console.error('[Auth] Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 500,
    });
  }
});

export default router;
