import { Router } from 'express';
import {
  listarBitacora,
  listarResidentes,
  listarSolicitudes,
  listarTodosPases,
  obtenerResumenAdmin,
  resolverSolicitud,
} from '../services/resipass.service';
import { validarResolucionSolicitud } from '../utils/validacion';

const router = Router();

router.get('/resumen', async (_req, res, next) => {
  try {
    const data = await obtenerResumenAdmin();
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/residentes', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = await listarResidentes(q);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/solicitudes', async (req, res, next) => {
  try {
    const estado = typeof req.query.estado === 'string' ? req.query.estado : undefined;
    const data = await listarSolicitudes(estado);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.patch('/solicitudes/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !id.trim()) {
      res.status(400).json({ error: 'ID de solicitud inválido' });
      return;
    }
    const { decision, motivo_rechazo } = validarResolucionSolicitud(req.body);
    const data = await resolverSolicitud(id, req.usuario!.id, decision, motivo_rechazo);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/pases', async (_req, res, next) => {
  try {
    const data = await listarTodosPases();
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/bitacora', async (_req, res, next) => {
  try {
    const data = await listarBitacora(100);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

export default router;