import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/validacion';

export function manejarErrores(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error('[ResiPass Error]', err.message);
  res.status(500).json({ error: 'Error interno del servidor' });
}