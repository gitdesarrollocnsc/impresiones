import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  GetListarPuntajeTotalXDiaResponse,
  GetListarPuntajeTotalXMesResponse,
  GetListarPuntajeTotalXTrimestreResponse,
  GetListarPuntajeTotalXYearResponse,
} from "../models/ReportePuntaje";

export function getListarReportePuntajeXDia() {
  return http.get<GetListarPuntajeTotalXDiaResponse[]>(
    API_ROUTES.REPORTE.LISTAR_PUNTAJE_DIA
  );
}

export function getListarReportePuntajeXMes(codigoMes: number) {
  return http.get<GetListarPuntajeTotalXMesResponse[]>(
    API_ROUTES.REPORTE.LISTAR_PUNTAJE_MES,
    {
      codigoMes,
    }
  );
}

export function getListarReportePuntajeXTrimestre(codigoPeriodo: number) {
  return http.get<GetListarPuntajeTotalXTrimestreResponse[]>(
    API_ROUTES.REPORTE.LISTAR_PUNTAJE_TRIMES,
    {
      codigoPeriodoXCiclo: codigoPeriodo,
    }
  );
}

export function getListarReportePuntajeXYear() {
  return http.get<GetListarPuntajeTotalXYearResponse[]>(
    API_ROUTES.REPORTE.LISTAR_PUNTAJE_YEAR
  );
}
