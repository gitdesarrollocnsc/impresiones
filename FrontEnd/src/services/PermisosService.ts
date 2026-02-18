import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  GetListaConfigPermisosResponse,
  GetValidaPermisosResponse,
  PostRegistroConfigPermisos,
  PostRegistroConfigPermisosResponse,
} from "../models/Permisos";

export function getListarConfiguracionPermisos(
  codigoYear?: number,
  codigoLocal?: string,
  codigoPagina?: number,
  fechaIni?: Date,
  fechaF?: Date
) {
  let fechaInicio = null;
  if (fechaIni) {
    const fi = new Date(fechaIni);
    fi.setHours(0, 0, 0, 0);
    fechaInicio = fi.toLocaleString("sv-SE").replace(" ", "T");
  }

  let fechaFin = null;
  if (fechaF) {
    const ff = new Date(fechaF);
    ff.setHours(23, 59, 59, 999);
    fechaFin = ff.toLocaleString("sv-SE").replace(" ", "T");
  }

  return http.get<GetListaConfigPermisosResponse[]>(
    API_ROUTES.PERMISOS.LISTA_PERMISOS,
    { codigoYear, codigoLocal, codigoPagina, fechaInicio, fechaFin }
  );
}

export function postRegistrarConfiguracionPermisos(
  data: PostRegistroConfigPermisos[]
) {
  return http.post<PostRegistroConfigPermisosResponse>(
    API_ROUTES.PERMISOS.REGISTRAR_PERMISOS,
    data
  );
}

export function getValidaPermiso(
  codigoLocal?: string,
  codigoPagina?: number,
  codigoGrupo?: number
) {
  return http.get<GetValidaPermisosResponse[]>(
    API_ROUTES.PERMISOS.LISTA_VALIDA_PERMISOS,
    { codigoLocal, codigoPagina, codigoGrupo }
  );
}
