// components/ProtectedRoute.tsx
import { useState, useEffect, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedGroups?: number[];
}

const PUBLIC_INTERNAL_ROUTES = ["/inicio/inicio"];

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedGroups,
}) => {
  const { isAuthenticated, user, allowedRoutes, isLoading, menuLoaded } =
    useAuth();

  const location = useLocation();
  const pathActual = location.pathname.replace("/frontEnd", "");

  //Aún cargando datos
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  // No autenticado
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Ruta pública interna → siempre permitir
  if (PUBLIC_INTERNAL_ROUTES.includes(pathActual)) {
    return <>{children}</>;
  }

  // Si aún no cargaron las rutas, NO bloquees todavía
  if (allowedRoutes.length === 0) {
    // permitimos pasar temporalmente
    return <>{children}</>;
  }

  // Ahora sí validamos contra el menú
  const existeEnMenu = allowedRoutes.some(
    (ruta) => pathActual === ruta || pathActual.startsWith(ruta + "/")
  );

  if (!existeEnMenu) {
    return <Navigate to="/no-autorizado" replace />;
  }

  // Existe pero no tiene permisos (menú vacío)
  if (allowedRoutes.length === 0) {
    return <Navigate to="/inicio/inicio" replace />;
  }

  // Validar grupo (opcional)
  if (
    allowedGroups &&
    user &&
    !allowedGroups.includes(Number(user.codigoGrupo))
  ) {
    return <Navigate to="/no-autorizado" replace />;
  }

  // OK
  return <>{children}</>;
};

export default ProtectedRoute;
