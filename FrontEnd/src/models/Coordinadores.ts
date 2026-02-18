export interface GetListarCoordinador {
  year: number;
}

export interface GetListarCoordinadorResponse {
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoYear: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoCategoria: number;
  nombreCategoria: string;
  codigoEquipo: number;
  nombreEquipo: string;
  codigoGrado: number;
  nombreGrado: string;
  swActivo: boolean;
}

export interface PostRegistrarCoordinador {
  codigoIntegrante: string;
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoEquipo: number;
  codigoGrado: number;
  swActivo: boolean;
}

export interface PostRegistrarCoordinadorResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarCoordinador {
  codigoIntegrante: string;
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoEquipo: number;
  swActivo: boolean;
  codigoIntegranteNuevo: string;
}

export interface PutActualizarCoordinadorResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarSwActivoCoordinador {
  codigoIntegrante: string;
  codigoYear: number;
}

export interface PutActualizarSwActivoCoordinadorResponse {
  rpta: number;
  mensaje: string;
}

export interface DeleteEliminarCoordinador {
  codigoIntegrante: string;
  codigoYear: number;
}

export interface DeleteEliminarCoordinadorResponse {
  rpta: number;
  mensaje: string;
}
