export interface GetListaCapitanes {
  year: number;
}
export interface GetListaCapitanesResponse {
  nroRegistro: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoCategoria: number;
  nombreCategoria: string;
  codigoFamilia: number;
  nombreFamilia: string;
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoGrado: number;
  nombreGrado: string;
  codigoYear: number;
  swActivo: boolean;
}

export interface PostRegistrarCapitanes {
  codigoIntegrante: string;
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoEquipo: number;
  swActivo: boolean;
  codigoGrado: number;
}

export interface PostRegistroCapitanesResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarCapitanes {
  codigoIntegrante: string;
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoEquipo: number;
  swActivo: boolean;
  codigoGrado: number;
  codigoIntegranteNuevo: string;
}

export interface PutActualizarCapitanesResponse {
  rpta: number;
  mensaje: string;
}

export interface DeleteEliminarCapitanes {
  codigoIntegrante: string;
  codigoYear: number;
}

export interface DeleteEliminarCapitanesResponse {
  rpta: number;
  mensaje: string;
}
