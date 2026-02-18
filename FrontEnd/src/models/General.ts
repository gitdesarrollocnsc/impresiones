export interface GetListaYearResponse {
  codigoYear: number;
}

export interface GetListaLocalResponse {
  codigoLocal: string;
  descripcion: string;
}

export interface GetListaCategoriasResponse {
  codigoCategoria: number;
  nombreCategoria: string;
  swDefecto: boolean;
}

export interface GetListaEquiposResponse {
  codigoEquipo: number;
  simbolo: string;
  color: string;
  swDefecto: boolean;
}

export interface GetListaMotivoPuntjResponse {
  codigoMotivoPuntaje: number;
  descripcionMotivoPuntaje: string;
  swActivo: boolean;
}

export interface GetListaIntegrantesXCategoriaResponse {
  nombreIntegrante: string;
  codigoIntegrante: string;
}

export interface GetListaActividadesXCategoriaResponse {
  codigoActividad: number;
  nombreActividad: string;
}

export interface GetListaTipoActividadResponse {
  codigoTipoActividad: number;
  nombreTipoActividad: string;
}

export interface GetListaTipoPeriodoResponse {
  codigoTipoPeriodo: number;
  nombreTipoPeriodo: string;
}

export interface GetListaGradoResponse {
  codigoGrado: number;
  nombreGrado: string;
}

export interface GetListaPaginaResponse {
  codigoPagina: number;
  nombrePagina: string;
}

export interface GetListaPerfilResponse {
  codigoPerfil: number;
  nombrePerfil: string;
}

export interface GetListaAmbitoResponse {
  codigoAmbito: number;
  nombreAmbito: string;
}

export interface GetValidaCapitanCoordinadorResponse {
  rpta: number;
  mensaje: string;
}

export interface GetListaFamiliaTipoBusqueda {
  codigoBusqueda: number;
  nombreBusqueda: string;
}

export interface GetListaGradoRegPuntResponse {
  codigoGrado: number;
  nombreGrado: string;
  descripcionGrado: string;
}

export interface GetListaSeccionResponse {
  codigoSeccion: number;
  nombreSeccion: string;
}

export interface GetListaEquiposResponse {
  codigoEquipo: number;
  simbolo: string;
  color: string;
  swDefecto: boolean;
}

export interface GetListaAlumnosXLocalResponse {
  nombreIntegrante: string;
  codigoIntegrante: string;
  codigoGrado: number;
  codigoSeccion: number;
  nombreSeccion: string;
  nombreCortoGrado: string;
  nombreFamilia: string;
}

export interface GetListaAulasResponse {
  codigoOrden: number;
  codigoYear: number;
  codigoLocal: string;
  codigoGrado: number;
  nombreGrado: string;
  codigoSeccion: number;
  nombreSeccion: string;
  nombreAula: string;
}

export interface GetListaMotivoMerito {
  codigoMerito: number;
  nombreMerito: string;
}

export interface GetListarYearXCicloResponse {
  idYearXCiclo: number;
  nombreCiclo: string;
  fechaInicio: Date;
  fechaFin: Date;
}

export interface GetListarMesesResponse {
  codigoMes: number;
  nombreMes: string;
}
