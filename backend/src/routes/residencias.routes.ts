import { Router } from 'express';
import { listar, obtenerPorId } from '../controllers/residencias.controller';

const router = Router();

router.get('/', listar);
router.get('/:id', obtenerPorId);

export default router;
