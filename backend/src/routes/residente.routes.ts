import { Router } from 'express';
import {
  actualizarPerfilResidente,
  crearPase,
  listarPasesPorResidente,
  obtenerPerfilResidente,
  revocarPase,
} from '../services/resipass.service';
import { validarActualizacionPerfil, validarNuevoPase } from '../utils/validacion';

const router = Router();

router.get('/perfil', async (req, res, next) => {
  try {
    const data = await obtenerPerfilResidente(req.usuario!.id);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.patch('/perfil', async (req, res, next) => {
  try {
    const payload = validarActualizacionPerfil(req.body);
    const data = await actualizarPerfilResidente(req.usuario!.id, payload);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/pases', async (req, res, next) => {
  try {
    const data = await listarPasesPorResidente(req.usuario!.id);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.post('/pases', async (req, res, next) => {
  try {
    const payload = validarNuevoPase(req.body);
    const data = await crearPase(req.usuario!.id, payload);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

router.patch('/pases/:id/revocar', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !id.trim()) {
      res.status(400).json({ error: 'ID de pase inválido' });
      return;
    }
    const data = await revocarPase(id, req.usuario!.id);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

export default router;