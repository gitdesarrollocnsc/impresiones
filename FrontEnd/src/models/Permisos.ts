export interface GetListaConfigPermisos {
  codigoYear: number;
  codigoLocal: string;
  codigoPagina: number;
  fechaInicio: Date;
  fechaFin: Date;
}

export interface GetListaConfigPermisosResponse {
  idPermiso: number;
  codigoYear: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoPagina: number;
  codigoPerfil: number;
  fechaInicio: Date;
  fechaFin: Date;
}

export interface ListaPermisoVista {
  idPermiso: number;
  codigoYear: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoPagina: number;
  codigoPerfil: number;
  nombrePerfil: string;
  fechaInicio: Date | null;
  fechaFin: Date | null;
}

export interface PostRegistroConfigPermisos {
  idPermiso: number;
  codigoYear: number;
  codigoLocal: string;
  codigoPagina: number;
  codigoPerfil: number;
  fechaInicio: string | null;
  fechaFin: string | null;
  codigoUsuario: number;
}

export interface PostRegistroConfigPermisosResponse {
  rpta: number;
}

export interface PutActualizarConfigPermisos {
  idPermiso: number;
  codigoYear: number;
  codigoLocal: string;
  codigoPagina: number;
  codigoPerfil: number;
  fechaInicio: Date;
  fechaFin: Date;
}

export interface PutActualizarConfigPermisosResponse {
  rpta: number;
}

export interface GetValidaPermisosResponse {
  idPermiso: number;
  codigoPagina: number;
}
