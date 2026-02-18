import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  GetListaFamiliasResponse,
  GetObtenerFamiliaResponse,
  PostRegistrarFamiliaResponse,
  PostActualizarFamiliaResponse,
  PutActualizarSwActivoFamiliaResponse,
  DeleteEliminarFamiliaResponse,
  DeleteEliminarFamilia,
} from "../models/Familias";

export function getListarFamilias(
  codigoYear?: number,
  codigoLocal?: string,
  codigoCategoria?: number,
  codigoFamilia?: number,
  codigoBusqueda?: number,
  nombreBusqueda?: string
) {
  return http.get<GetListaFamiliasResponse[]>(
    API_ROUTES.FAMILIAS.LISTA_FAMILIAS,
    {
      codigoYear,
      codigoLocal,
      codigoCategoria,
      codigoFamilia,
      codigoBusqueda,
      nombreBusqueda,
    }
  );
}

export function postRegistrarFamilias(payload: {
  codigoIntegrante: string;
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoEquipo: number;
}) {
  return http.post<PostRegistrarFamiliaResponse>(
    API_ROUTES.FAMILIAS.REGISTRAR_FAMILIAS,
    payload
  );
}

export function putActualizarFamilia(payload: {
  codigoIntegrante: string;
  codigoLocal: string;
  codigoCategoria: number;
  codigoFamilia: number;
  swActivo: boolean;
  codigoYear: number;
}) {
  return http.put<PostActualizarFamiliaResponse>(
    API_ROUTES.FAMILIAS.ACTUALIZAR_FAMILIA,
    payload
  );
}

export function getObtenerFamilia(
  codigoIntegrante: string,
  codigoYear: number
) {
  return http.get<GetObtenerFamiliaResponse>(
    API_ROUTES.FAMILIAS.OBTENER_FAMILIA,
    { codigoIntegrante, codigoYear }
  );
}

export function putSwActivoFamilia(
  codigoIntegrante: string,
  codigoYear: number
) {
  return http.put<PutActualizarSwActivoFamiliaResponse>(
    API_ROUTES.FAMILIAS.SW_ACTUALIZAR_FAMILIA,
    { codigoIntegrante, codigoYear }
  );
}

export function deleteEliminarFamilia(payload: DeleteEliminarFamilia) {
  return http.delete<DeleteEliminarFamiliaResponse>(
    API_ROUTES.FAMILIAS.ELIMINAR_FAMILIA,
    payload
  );
}
