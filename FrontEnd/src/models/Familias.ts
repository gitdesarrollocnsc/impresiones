export interface GetListaFamilias {
  year: number;
  local: number;
  nombreLocal: string;
  categoria: number;
  nombreCategoria: string;
  familia: number;
  nombreFamilia: string;
}

export interface GetListaFamiliasResponse {
  nroRegistro: string;
  codigoLocal: string;
  nombreLocal: string;
  codigoCategoria: number;
  nombreCategoria: string;
  codigoFamilia: number;
  nombreFamilia: string;
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoYear: number;
  swActivo: boolean;
}

export interface PostRegistrarFamilia {
  codigoIntegrante: number;
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoEquipo: number;
  swActivo: boolean;
}

export interface PostRegistrarFamiliaResponse {
  rpta: number;
  mensaje?: string;
}

export interface PostActualizarFamilia {
  codigoIntegrante: number;
  codigoCategoria: number;
  codigoLocal: string;
  swActivo: boolean;
}

export interface PostActualizarFamiliaResponse {
  rpta: number;
  mensaje?: string;
}

export interface GetObtenerFamilia {
  codigoIntegrante: string;
}

export interface GetObtenerFamiliaResponse {
  codigoIntegrante: string;
  codigoYear: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoCategoria: number;
  nombreCategoria: string;
  codigoEquipo: number;
  nombreEquipo: string;
  swActivo: boolean;
}

export interface PutActualizarSwActivoFamilia {
  codigoIntegrante: string;
  codigoYear: number;
}

export interface PutActualizarSwActivoFamiliaResponse {
  rpta: number;
  mensaje?: string;
}

export interface DeleteEliminarFamilia {
  codigoIntegrante: string;
}

export interface DeleteEliminarFamiliaResponse {
  rpta: number;
  mensaje: string;
}
