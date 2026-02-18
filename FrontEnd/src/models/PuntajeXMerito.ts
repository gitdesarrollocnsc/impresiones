export interface GetListarPuntajeXMerito {
  codigoYear: number;
  codigoLocal: number;
}

export interface GetListarPuntajeXMeritoResponse {
  codigoYear: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoCategoria: number;
  nombreCategoria: string;
  puntaje: number;
  puntajeFormativo: number;
  swDefecto: boolean;
  codigoUsuario: number;
  nombreUsuario: string;
  ultimaFecha: Date;
  orden: number;
}

export interface PostRegistrarPuntajeXMerito {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  puntaje: number;
  puntajeFormativo: number;
  swDefecto: boolean;
  codigoUsuario: number;
}

export interface PostRegistrarPuntajeXMeritoResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarPuntajeXMerito {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  orden: number;
  puntaje: number;
  puntajeFormativo: number;
  swDefecto: boolean;
}

export interface PutActualizarPuntajeXMeritoResponse {
  rpta: number;
  mensaje: string;
}

export interface DeleteEliminarPuntajeXPosicion {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  orden: number;
}

export interface DeleteEliminarPuntajeXPosicionResponse {
  rpta: number;
  mensaje: string;
}

export interface DeleteEliminarPuntajeXMerito {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  orden: number;
}

export interface DeleteEliminarPuntajeXMeritoResponse {
  rpta: number;
  mensaje: string;
}
