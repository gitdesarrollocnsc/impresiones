import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  DeleteEliminarConfiguracionActividad,
  DeleteEliminarConfiguracionActividadResponse,
  GetListaConfigActividadesResponse,
  PostRegistrarConfigActividades,
  PostRegistrarConfigActividadesResponse,
  PutActualizarConfigActividades,
  PutActualizarConfigActividadesResponse,
  PutActualizarSwActivoConfigActividades,
  PutActualizarSwActivoConfigActividadesResponse,
} from "../models/Configuracion";

export function getListarConfiguracion(
  codigoYear?: number,
  codigoLocal?: string,
  codigoCategoria?: number
) {
  return http.get<GetListaConfigActividadesResponse[]>(
    API_ROUTES.CONFIGURACION.LISTA_CONFIGURACION,
    { codigoYear, codigoLocal, codigoCategoria }
  );
}

export function postRegistrarConfiguracion(
  data: PostRegistrarConfigActividades
) {
  return http.post<PostRegistrarConfigActividadesResponse>(
    API_ROUTES.CONFIGURACION.REGISTRAR_CONFIGURACION,
    data
  );
}

export function putActualizarConfiguracion(
  data: PutActualizarConfigActividades
) {
  return http.put<PutActualizarConfigActividadesResponse>(
    API_ROUTES.CONFIGURACION.ACTUALIZAR_CONFIGURACION,
    data
  );
}

export function putActualizarSwActivoConfiguracion(
  data: PutActualizarSwActivoConfigActividades
) {
  return http.put<PutActualizarSwActivoConfigActividadesResponse>(
    API_ROUTES.CONFIGURACION.ACTUALIZAR_SW_CONFIGURACION,
    data
  );
}

export function deleteEliminarConfiguracionActividad(
  data: DeleteEliminarConfiguracionActividad
) {
  return http.delete<DeleteEliminarConfiguracionActividadResponse>(
    API_ROUTES.CONFIGURACION.ELIMINAR_CONFIGURACION,
    data
  );
}
