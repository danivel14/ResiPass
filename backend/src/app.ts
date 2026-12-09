import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { env } from './config/env';
import { autenticar, requerirRol } from './middleware/auth';
import { manejarErrores } from './middleware/errores';
import { cabecerasSeguridad } from './middleware/seguridad';
import adminRoutes from './routes/admin.routes';
import authRoutes from './routes/auth.routes';
import pasesRoutes from './routes/pases.routes';
import residenciasRoutes from './routes/residencias.routes';
import residenteRoutes from './routes/residente.routes';
import solicitudesRoutes from './routes/solicitudes.routes';

const app = express();

app.disable('x-powered-by');
app.use(cabecerasSeguridad);
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '50kb' }));

app.get('/health', (_req, res) => {
  res.json({
    estado: 'ok',
    servicio: 'resipass-backend',
    supabase: env.supabaseConfigured ? 'conectado' : 'sin_configurar',
  });
});

// Rutas públicas (autenticación y envío de solicitudes de registro)
app.use('/api/auth', authRoutes);
app.use('/api/solicitudes', solicitudesRoutes);

// Portal Web: estrictamente solo ADMIN
app.use('/api/residencias', autenticar, requerirRol('ADMIN'), residenciasRoutes);
app.use('/api/admin', autenticar, requerirRol('ADMIN'), adminRoutes);

// App Móvil · Residente: estrictamente RESIDENTE sobre su propia cuenta
app.use('/api/residente', autenticar, requerirRol('RESIDENTE'), residenteRoutes);

// App Móvil · Garita: validación de PIN para GUARDIA o ADMIN
app.use('/api/pases', autenticar, requerirRol('GUARDIA', 'ADMIN'), pasesRoutes);

// Servir el frontend compilado en el mismo puerto 3000
const frontendDistDir = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && req.path !== '/health') {
      res.sendFile(path.join(frontendDistDir, 'index.html'));
      return;
    }
    next();
  });
}

app.use(manejarErrores);

export default app;