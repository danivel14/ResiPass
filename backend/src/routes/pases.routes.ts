import { Router } from 'express';
import { crearLimitador } from '../middleware/seguridad';
import { listarBitacora, validarPinAcceso } from '../services/resipass.service';
import { validarPin } from '../utils/validacion';

const router = Router();
const limitadorPin = crearLimitador(30, 60_000);

router.post('/validar', limitadorPin, async (req, res, next) => {
  try {
    const pin = validarPin(req.body);
    const data = await validarPinAcceso(pin, req.usuario!.id, req.usuario!.nombre_completo);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/bitacora', async (_req, res, next) => {
  try {
    const data = await listarBitacora(50);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

export default router;