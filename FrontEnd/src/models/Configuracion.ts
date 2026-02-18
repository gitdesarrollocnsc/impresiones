export interface GetListaConfigActividades {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
}

export interface GetListaConfigActividadesResponse {
  codigoYear: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoCategoria: number;
  nombreCategoria: string;
  codigoActividad: number;
  nombreActividad: string;
  codigoTipoActividad: number;
  nombreTipoActividad: string;
  swCompetencia: boolean;
  swMultiPunto: boolean;
  swPuntajeSelectivo: boolean;
  codigoTipoPeriodo: number;
  nombreTipoPeriodo: string;
  swActivo: boolean;
  codigoAmbito: number;
  nombreAmbito: string;
  codigoUsuario: number;
  ultimaFecha: Date;
}

export interface PostRegistrarConfigActividades {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoActividad: number;
  codigoTipoActividad: number;
  swCompetencia: boolean;
  swMultiPunto: boolean;
  swPuntajeSelectivo: boolean;
  codigoTipoPeriodo: number;
  codigoAmbito: number;
  codigoUsuario: number;
}

export interface PostRegistrarConfigActividadesResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarConfigActividades {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoActividad: number;
  codigoTipoActividad: number;
  swCompetencia: boolean;
  swMultiPunto: boolean;
  swPuntajeSelectivo: boolean;
  codigoTipoPeriodo: number;
  codigoAmbito: number;
  swActivo: boolean;
  codigoUsuario: number;
}

export interface PutActualizarConfigActividadesResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarSwActivoConfigActividades {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoActividad: number;
}

export interface PutActualizarSwActivoConfigActividadesResponse {
  rpta: number;
  mensaje: string;
}

export interface DeleteEliminarConfiguracionActividad {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoActividad: number;
}

export interface DeleteEliminarConfiguracionActividadResponse {
  rpta: number;
  mensaje: string;
}
