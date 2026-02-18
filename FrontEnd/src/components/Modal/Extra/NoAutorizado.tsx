import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { COD_GRUPO } from "../../../utils/CodigoGrupo";

export default function NoAutorizado() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleRedirect = () => {
    const grupo = Number(user?.codigoGrupo);

    navigate("/inicio/inicio");
    /*
    if (grupo === 11) {
      navigate("/inicio/calendario");
    } else if (grupo === 7 || grupo === 8) {
      navigate("/inicio/Actividades");
    } else if (grupo == COD_GRUPO.ADMINISTRADOR) {
      navigate("/inicio/reunionesA");
    } else {
      
    }
    */
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 text-center px-4">
      <h1 className="text-3xl font-bold text-red-600 mb-2">Acceso denegado</h1>
      <p className="text-gray-600 mb-6">
        No tienes permisos para acceder a esta sección.
      </p>

      <button
        onClick={handleRedirect}
        className="px-5 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
      >
        Ir a incio
      </button>
    </div>
  );
}
