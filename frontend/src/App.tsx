import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import RutaProtegida from './components/RutaProtegida';
import { rutaPorRol } from './lib/roles';
import Admin from './pages/Admin';
import Guardia from './pages/Guardia';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Residente from './pages/Residente';
import OfflineIndicator from './components/OfflineIndicator';

// "/" lleva a cada persona a la pantalla de su rol
function Inicio() {
  const { usuario, cargando } = useAuth();
  if (cargando) return <p className="p-6 text-sm text-slate-600">Cargando...</p>;
  return <Navigate to={usuario ? rutaPorRol(usuario.rol) : '/login'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route
            path="/admin"
            element={
              <RutaProtegida roles={['ADMIN']}>
                <Admin />
              </RutaProtegida>
            }
          />
          <Route
            path="/residente"
            element={
              <RutaProtegida roles={['RESIDENTE']}>
                <Residente />
              </RutaProtegida>
            }
          />
          <Route
            path="/guardia"
            element={
              <RutaProtegida roles={['GUARDIA']}>
                <Guardia />
              </RutaProtegida>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
          <OfflineIndicator />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
