import { Router } from 'express';
import { crearLimitador } from '../middleware/seguridad';
import { listarResidenciasPublicas } from '../services/residencias.service';
import { crearSolicitud } from '../services/resipass.service';
import { validarNuevaSolicitud } from '../utils/validacion';

const router = Router();
const limitadorRegistro = crearLimitador(15, 60_000);

router.get('/residencias-disponibles', async (_req, res, next) => {
  try {
    const data = await listarResidenciasPublicas();
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.post('/', limitadorRegistro, async (req, res, next) => {
  try {
    const payload = validarNuevaSolicitud(req.body);
    const data = await crearSolicitud(payload);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

export default router;