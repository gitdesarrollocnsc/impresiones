import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  DeleteEliminarCoordinador,
  DeleteEliminarCoordinadorResponse,
  GetListarCoordinadorResponse,
  PostRegistrarCoordinador,
  PostRegistrarCoordinadorResponse,
  PutActualizarCoordinador,
  PutActualizarCoordinadorResponse,
  PutActualizarSwActivoCoordinador,
  PutActualizarSwActivoCoordinadorResponse,
} from "../models/Coordinadores";

export function getListarCoordinador(codigoYear?: number) {
  return http.get<GetListarCoordinadorResponse[]>(
    API_ROUTES.COORDINADOR.LISTA_COORDINADOR,
    { codigoYear }
  );
}

export function postRegistrarCoordinador(data: PostRegistrarCoordinador) {
  return http.post<PostRegistrarCoordinadorResponse>(
    API_ROUTES.COORDINADOR.REGISTRAR_COORDINADOR,
    data
  );
}

export function putActualizarCoordinador(data: PutActualizarCoordinador) {
  return http.put<PutActualizarCoordinadorResponse>(
    API_ROUTES.COORDINADOR.ACTUALIZAR_COORDINADOR,
    data
  );
}

export function putActualizarSwActivoCoordinador(
  data: PutActualizarSwActivoCoordinador
) {
  return http.put<PutActualizarSwActivoCoordinadorResponse>(
    API_ROUTES.COORDINADOR.ACTUALIZAR_SW_COORDINADOR,
    data
  );
}

export function deleteEliminarCoordinador(data: DeleteEliminarCoordinador) {
  return http.put<DeleteEliminarCoordinadorResponse>(
    API_ROUTES.COORDINADOR.ELIMINAR_COORDINADOR,
    data
  );
}
