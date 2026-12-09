import type { NextFunction, Request, Response } from 'express';
import {
  crearResidencia,
  listarResidencias,
  obtenerResidenciaPorId,
} from '../services/residencias.service';
import { validarNuevaResidencia } from '../utils/validacion';

export async function listar(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await listarResidencias();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

export async function crear(req: Request, res: Response, next: NextFunction) {
  try {
    const payload = validarNuevaResidencia(req.body);
    const data = await crearResidencia(payload);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function obtenerPorId(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = req.params;

    if (typeof id !== 'string') {
      res.status(400).json({ error: 'ID de residencia inválido' });
      return;
    }

    const data = await obtenerResidenciaPorId(id);

    if (!data) {
      res.status(404).json({ error: 'Residencia no encontrada' });
      return;
    }

    res.json({ data });
  } catch (err) {
    next(err);
  }
}