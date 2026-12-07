import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { autenticar, requerirRol } from './middleware/auth';
import { manejarErrores } from './middleware/errores';
import authRoutes from './routes/auth.routes';
import residenciasRoutes from './routes/residencias.routes';

const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ estado: 'ok', servicio: 'resipass-backend' });
});

app.use('/api/auth', authRoutes);

// Solo el administrador gestiona el padron de residencias
app.use('/api/residencias', autenticar, requerirRol('ADMIN'), residenciasRoutes);

app.use(manejarErrores);

export default app;
