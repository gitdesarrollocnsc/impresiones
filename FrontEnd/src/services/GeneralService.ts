import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  GetListaActividadesXCategoriaResponse,
  GetListaAlumnosXLocalResponse,
  GetListaAmbitoResponse,
  GetListaAulasResponse,
  GetListaCategoriasResponse,
  GetListaEquiposResponse,
  GetListaFamiliaTipoBusqueda,
  GetListaGradoRegPuntResponse,
  GetListaGradoResponse,
  GetListaIntegrantesXCategoriaResponse,
  GetListaLocalResponse,
  GetListaMotivoMerito,
  GetListaMotivoPuntjResponse,
  GetListaPaginaResponse,
  GetListaPerfilResponse,
  GetListarMesesResponse,
  GetListarYearXCicloResponse,
  GetListaSeccionResponse,
  GetListaTipoActividadResponse,
  GetListaTipoPeriodoResponse,
  GetListaYearResponse,
  GetValidaCapitanCoordinadorResponse,
} from "../models/General";

export function getListarYear() {
  return http.get<GetListaYearResponse[]>(API_ROUTES.GENERAL.LISTA_YEAR);
}

export function getListarLocal() {
  return http.get<GetListaLocalResponse[]>(API_ROUTES.GENERAL.LISTA_LOCAL);
}

export function getListarCategorias() {
  return http.get<GetListaCategoriasResponse[]>(
    API_ROUTES.GENERAL.LISTA_CATEGORIAS
  );
}

export function getListarEquipos() {
  return http.get<GetListaEquiposResponse[]>(API_ROUTES.GENERAL.LISTA_EQUIPOS);
}

export function getListarMotivoPuntj() {
  return http.get<GetListaMotivoPuntjResponse[]>(
    API_ROUTES.GENERAL.LISTA_MOTIVO
  );
}

export function getListarIntegrantesXCategoria(
  codigoCategoria: number,
  codigoYear: number,
  codigoLocal: string,
  codigoIntegrante?: string
) {
  return http.get<GetListaIntegrantesXCategoriaResponse[]>(
    API_ROUTES.GENERAL.LISTAR_INTEGRANTES_CATEGORIA,
    { codigoCategoria, codigoYear, codigoLocal, codigoIntegrante }
  );
}

export function getListarIntegrantesXCatXFam(
  codigoCategoria: number,
  codigoFamilia: number,
  codigoYear: number,
  codigoLocal: string,
  codigoIntegrante?: string
) {
  return http.get<GetListaIntegrantesXCategoriaResponse[]>(
    API_ROUTES.GENERAL.LISTAR_INTEGRANTES_CAT_FAM,
    {
      codigoCategoria,
      codigoFamilia,
      codigoYear,
      codigoLocal,
      codigoIntegrante,
    }
  );
}

export function getListarCoordIntegrantesXCatXFam(
  codigoCategoria: number,
  codigoFamilia: number,
  codigoLocal: string,
  codigoYear: number,
  codigoIntegrante?: string
) {
  return http.get<GetListaIntegrantesXCategoriaResponse[]>(
    API_ROUTES.GENERAL.LISTAR_COORD_INTEGRANTES_CAT_FAM,
    {
      codigoCategoria,
      codigoFamilia,
      codigoLocal,
      codigoYear,
      codigoIntegrante,
    }
  );
}

export function getListarActividadXCat(codigoCategoria: number) {
  return http.get<GetListaActividadesXCategoriaResponse[]>(
    API_ROUTES.GENERAL.LISTAR_ACTIVIDAD_X_CAT,
    { codigoCategoria }
  );
}

export function getListarTipoActividad() {
  return http.get<GetListaTipoActividadResponse[]>(
    API_ROUTES.GENERAL.LISTAR_TIPO_ACTIVIDAD
  );
}

export function getListarTipoPeriodo() {
  return http.get<GetListaTipoPeriodoResponse[]>(
    API_ROUTES.GENERAL.LISTAR_TIPO_PERIODO
  );
}

export function getListarGrado(codigoLocal: string) {
  return http.get<GetListaGradoResponse[]>(API_ROUTES.GENERAL.LISTAR_GRADO, {
    codigoLocal,
  });
}

export function getListarPagina() {
  return http.get<GetListaPaginaResponse[]>(API_ROUTES.GENERAL.LISTAR_PAGINA);
}

export function getListarPerfil() {
  return http.get<GetListaPerfilResponse[]>(API_ROUTES.GENERAL.LISTAR_PERFIL);
}

export function getListarAmbito() {
  return http.get<GetListaAmbitoResponse[]>(API_ROUTES.GENERAL.LISTAR_AMBITO);
}

export function getValidaCapitanCoordinador(
  codigoIntegrante: string,
  codigoYear: number
) {
  return http.get<GetValidaCapitanCoordinadorResponse>(
    API_ROUTES.GENERAL.VALIDA_CAPITAN_COORDINADOR,
    { codigoIntegrante, codigoYear }
  );
}

export function getListaFamiliaTipoBusqueda() {
  return http.get<GetListaFamiliaTipoBusqueda[]>(
    API_ROUTES.GENERAL.LISTA_TIPO_BUSQUEDA
  );
}

export function getListarGradoRegPunt(codigoLocal: string) {
  return http.get<GetListaGradoRegPuntResponse[]>(
    API_ROUTES.GENERAL.LISTAR_GRADO_GENERAL,
    {
      codigoLocal,
    }
  );
}

export function getListarSeccion(codigoLocal: string) {
  return http.get<GetListaSeccionResponse[]>(
    API_ROUTES.GENERAL.LISTAR_SECCION,
    { codigoLocal }
  );
}

export function getListarAlumnoXLocal(
  codigoLocal: string,
  codigoYear: number,
  codigoIntegrante?: string
) {
  return http.get<GetListaAlumnosXLocalResponse[]>(
    API_ROUTES.GENERAL.LISTA_ALUMNOS_LOCAL,
    {
      codigoLocal,
      codigoYear,
      codigoIntegrante,
    }
  );
}

export function getListarAlumnoXGradoXSeccion(
  codigoLocal: string,
  codigoYear: number,
  codigoGrado: number,
  codigoSeccion: number,
  codigoIntegrante?: string
) {
  return http.get<GetListaAlumnosXLocalResponse[]>(
    API_ROUTES.GENERAL.LISTA_ALUMNOS_GRADO_X_SECCION,
    {
      codigoLocal,
      codigoYear,
      codigoGrado,
      codigoSeccion,
      codigoIntegrante,
    }
  );
}

export function getListarAulas(
  codigoLocal: string,
  codigoYear: number,
  codigoGrado: number,
  codigoSeccion: number
) {
  return http.get<GetListaAulasResponse[]>(API_ROUTES.GENERAL.LISTA_AULAS, {
    codigoLocal,
    codigoYear,
    codigoGrado,
    codigoSeccion,
  });
}

export function getListarMotivoMerito() {
  return http.get<GetListaMotivoMerito[]>(
    API_ROUTES.GENERAL.LISTA_MOTIVO_MERITO
  );
}

export function getListarYearXCiclo(codigoLocal: string) {
  return http.get<GetListarYearXCicloResponse[]>(
    API_ROUTES.GENERAL.LISTA_YEAR_X_CICLO,
    {
      codigoLocal,
    }
  );
}

export function getListarMeses() {
  return http.get<GetListarMesesResponse[]>(API_ROUTES.GENERAL.LISTAR_MESES);
}
