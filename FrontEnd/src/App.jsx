import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import InactivityModal from "./components/Modal/Mensaje/InactivityModal";
import Login from "./page/Login";
import InicioMaster from "./page/Inicio-master";

import ListarActividades from "./components/Listar/ListarActividades";
import ListarCapitanes from "./components/Listar/ListarCapitanes";
import ListarFamilias from "./components/Listar/ListarFamilias";
import ListarPuntajeXMerito from "./components/Listar/ListarPuntajeXMerito";
import ListarPuntajeXPosicion from "./components/Listar/ListarPuntajeXPosicion";
import LucideGallery from "./utils/LucideGallery";
import ListarConfigActividades from "./components/Listar/ListarConfigActividad";
import ListarMantenimientoCoordinadores from "./components/Listar/ListarCoordinadores";
import ListarConfigPermisos from "./components/Listar/ListarConfigPermisos";
import RegistroPuntaje from "./components/Listar/ListarRegistroPuntaje";
import ReporteRegPuntaje from "./components/Listar/ListarReporteRegPuntaje";
import Ingreso_inicio from "./components/Modal/Extra/ingreso_inicio";

import { AuthProvider } from "./Context/AuthContext";
import { useAuth } from "./hooks/useAuth";
import NoAutorizado from "./components/Modal/Extra/NoAutorizado";
import ProtectedRoute from "./components/Modal/Extra/ProtectedRoute";

// ✅ NUEVO
import PedidosInsumos from "./page/PedidosInsumos";

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/inicio/*"
        element={
          <ProtectedRoute>
            <InicioMaster />
          </ProtectedRoute>
        }
      >
        <Route index element={<ListarActividades />} />
        <Route path="Actividades" element={<ListarActividades />} />
        <Route path="Capitanes" element={<ListarCapitanes />} />
        <Route path="Familias" element={<ListarFamilias />} />
        <Route path="PuntajexMerito" element={<ListarPuntajeXMerito />} />
        <Route path="PuntajexPosicion" element={<ListarPuntajeXPosicion />} />
        <Route path="Coordinadores" element={<ListarMantenimientoCoordinadores />} />
        <Route path="ConfigActividades" element={<ListarConfigActividades />} />
        <Route path="ConfigPermisos" element={<ListarConfigPermisos />} />
        <Route path="RegistroPuntaje" element={<RegistroPuntaje />} />
        <Route path="ReporteRegPuntaje" element={<ReporteRegPuntaje />} />
        <Route path="inicio" element={<Ingreso_inicio />} />

        {/* ✅ NUEVO */}
        <Route path="PedidosInsumos" element={<PedidosInsumos />} />
      </Route>

      <Route path="/icons" element={<LucideGallery />} />
      <Route path="/no-autorizado" element={<NoAutorizado />} />

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <AppRoutes />
          <InactivityModal />
        </div>
      </AuthProvider>
    </Router>
  );
}
