import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  DeleteEliminarActividad,
  DeleteEliminarActividadResponse,
  GetListaActividadesResponse,
  GetListarActividadesXCategoriaResponse,
  GetObtenerActividadResponse,
  PostRegistrarActividadesResponse,
  PutActualizarActividadesResponse,
} from "../models/Actividades";

export function getListarActividades(nombreActividad?: string) {
  return http.get<GetListaActividadesResponse[]>(
    API_ROUTES.ACTIVIDADES.LISTA_ACTIVIDADES,
    { nombreActividad }
  );
}

export function postRegistrarActividades(payload: {
  codigoCategoria: number;
  nombreActividad: string;
  codigoMotivoPuntaje: number;
  swActivo: boolean;
}) {
  return http.post<PostRegistrarActividadesResponse>(
    API_ROUTES.ACTIVIDADES.REGISTRAR_ACTIVIDADES,
    payload
  );
}

export function putActualizarActividades(payload: {
  codigoActividad: number;
  codigoCategoria: number;
  nombreActividad: string;
  codigoMotivoPuntaje: number;
  swActivo: boolean;
}) {
  return http.put<PutActualizarActividadesResponse>(
    API_ROUTES.ACTIVIDADES.ACTUALIZAR_ACTIVIDADES,
    payload
  );
}

export function putSwActividades(codigoActividad: number) {
  return http.put<PutActualizarActividadesResponse>(
    API_ROUTES.ACTIVIDADES.SW_ACTUALIZAR_ACTIVIDADES,
    { codigoActividad }
  );
}

export function getObtenerActividad(codigoActividad: number) {
  return http.get<GetObtenerActividadResponse>(
    API_ROUTES.ACTIVIDADES.OBTENER_ACTIVIDADES,
    { codigoActividad }
  );
}

export function deleteEliminarActividad(payload: DeleteEliminarActividad) {
  return http.delete<DeleteEliminarActividadResponse>(
    API_ROUTES.ACTIVIDADES.ELIMINAR_ACTIVIDADES,
    payload
  );
}

export function getListarConfigActividadesXCategoria(codigoCategoria: number) {
  return http.get<GetListarActividadesXCategoriaResponse[]>(
    API_ROUTES.ACTIVIDADES.LISTA_ACTIVIDADES_X_CATEGORIA,
    { codigoCategoria }
  );
}

export function getListarConfigActividadesXCategoriaXLocal(
  codigoLocal: string,
  codigoCategoria: number
) {
  return http.get<GetListarActividadesXCategoriaResponse[]>(
    API_ROUTES.ACTIVIDADES.LISTA_ACTIVIDADES_X_CATEGORIA_X_LOCAL,
    { codigoLocal, codigoCategoria }
  );
}
