import { Router } from 'express';
import { autenticar } from '../middleware/auth';

const router = Router();

// Devuelve el usuario autenticado (id, nombre y rol)
router.get('/me', autenticar, (req, res) => {
  res.json({ data: req.usuario });
});

export default router;
