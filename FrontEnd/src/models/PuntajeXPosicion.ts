export interface GetListarPuntajeXPosiciones {
  codigoYear: number;
  codigoLocal: number;
  codigoCategoria: number;
}

export interface GetListarPuntajeXPosicionesResponse {
  codigoYear: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoCategoria: number;
  nombreCategoria: string;
  orden: number;
  puntaje: number;
  puntajeFormativo: number;
  codigoUsuario: number;
  nombreUsuario: string;
  ultimaFecha: Date;
}

export interface PostRegistrarPuntajeXPosicion {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  orden: number;
  puntaje: number;
  puntajeFormativo: number;
  codigoUsuario: number;
}

export interface PostRegistrarPuntajeXPosicionResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarPuntajeXPosicion {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  orden: number;
  puntaje: number;
  puntajeFormativo: number;
}

export interface PutActualizarPuntajeXPosicionResponse {
  rpta: number;
  mensaje: string;
}
