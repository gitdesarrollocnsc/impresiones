export interface GetListaActividades {
  nombreActividad: string;
}

export interface GetListaActividadesResponse {
  codigoActividad: number;
  codigoCategoria: number;
  codigoMotivoPuntaje: number;
  nombreCategoria: string;
  nombreActividad: string;
  nombreMotivoPuntaje: string;
  swActividad: boolean;
}

export interface PostRegistrarActividades {
  nombreActivdad: string;
  codigoCategoria: number;
  swActivo: boolean;
}

export interface PostRegistrarActividadesResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarActividades {
  codigoActivdad: number;
  nombreActivdad: string;
  codigoCategoria: number;
  swActivo: boolean;
}

export interface PutActualizarActividadesResponse {
  rpta: number;
  mensaje: string;
}

export interface GetObtenerActividad {
  codigoActividad: number;
}

export interface GetObtenerActividadResponse {
  codigoActividad: number;
  codigoCategoria: number;
  nombreActividad: string;
  codigoMotivoPuntj: number;
  descripcionMotivoPuntj: string;
  swActivo: boolean;
}

export interface DeleteEliminarActividad {
  codigoActividad: number;
}

export interface DeleteEliminarActividadResponse {
  rpta: number;
  mensaje: string;
}

export interface GetListarActividadesXCategoriaResponse {
  codigoActividad: number;
  nombreActividad: string;
  swCompetencia: boolean;
  swMultiPunto: boolean;
  swPuntajeSelectivo: boolean;
  codigoAmbito: number;
  codigoTipoActividad: number;
}
