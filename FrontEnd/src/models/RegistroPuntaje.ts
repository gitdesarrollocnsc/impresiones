export interface GetListarRegistrarPuntaje {
  codigoYear: number;
  codigoLocal: string;
  codigoGrado: number;
  codigoSeccion: number;
  codigoCategoria: number;
  codigoActividad: number;
}

export interface GetListarRegistrarPuntajeResponse {
  idRegistro: number;
  codigoYear: number;
  codigoLocal: string;
  nombreLocal: string;
  codigoGrado: number;
  nombreGrado: string;
  nombreCortoGrado: string;
  codigoSeccion: number;
  nombreSeccion: string;
  codigoCategoria: number;
  nombreCategoria: string;
  codigoActividad: number;
  nombreActividad: string;
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoEquipo: number;
  nombreEquipo: string;
  colorEquipo: string;
  observaciones: string;
  orden: string;
  puntaje: number;
  ptjeFormativo: number;
  fechaRegistro: Date;
  codigoUsuario: number;
  ultimaFecha: Date;
  codigoTipoActividad: number;
  nombreTipoActividad: string;
  swCompetencia: boolean;
  swMultiPunto: boolean;
  swPuntajeSelectivo: boolean;
  codigoTipoPeriodo: number;
  nombreTipoPeriodo: string;
  codigoAmbito: number;
  nombreAmbito: string;
}

export interface PostRegistrarRegistroPuntaje {
  codigoLocal: string;
  codigoGrado: number;
  codigoSeccion: number;
  codigoCategoria: number;
  codigoActividad: number;
  codigoIntegrante: string;
  observaciones?: string;
  codigoMotivoMerito?: number;
  orden?: number;
  puntaje: number;
  ptjeFormativo: number;
  codigoUsuario: number;
  fechaRegistro?: Date;
}

export interface PostRegistrarRegistroPuntajeResponse {
  rpta: number;
  mensaje: string;
}

export interface PutActualizarRegistroPuntaje {
  idRegistro: number;

  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  codigoActividad: number;
  codigoGrado: number;
  codigoSeccion: number;

  codigoIntegrante: string;
  observaciones?: string;
  codigoMotivoMerito?: number;
  orden?: number;
  puntaje: number;
  ptjeFormativo: number;
  fechaRegistro?: Date;
}

export interface PutActualizarRegistroPuntajeResponse {
  rpta: number;
  mensaje: string;
}

export interface DeleteBorrarRegistroPuntaje {
  idRegistro: number;
}

export interface DeleteBorrarRegistroPuntajeResponse {
  rpta: number;
  mensaje: string;
}

export interface GetListarRegistrarPuntajeTabla1Response {
  codigoOrden: number;
  nombreOrden: string;
  idRegistro: number;
  codigoYear: number;
  codigoLocal: string;
  codigoGrado: number;
  nombreCortoGrado: string;
  codigoSeccion: number;
  nombreSeccion: string;
  nombreAula: string;
  codigoCategoria: number;
  codigoActividad: number;
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoFamilia: number;
  nombreFamilia: string;
  puntaje: number;
  ptjeFormativo: number;
  swPtjeFormativo: boolean;
  total: number;
}

export interface GetListarRegistrarPuntajeTabla2Response {
  codigoOrden: number;
  nombreOrden: string;
  idRegistro: number;
  codigoYear: number;
  codigoLocal: string;
  codigoGrado: number;
  codigoSeccion: number;
  codigoCategoria: number;
  codigoActividad: number;
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoFamilia: number;
  nombreFamilia: string;
  puntaje: number;
  ptjeFormativo: number;
  swPtjeFormativo: boolean;
  total: number;
}

export interface GetListarRegistrarPuntajeTabla3Response {
  codigoOrden: number;
  nombreOrden: string;
  idRegistro: number;
  codigoYear: number;
  codigoLocal: string;
  codigoGrado: number;
  codigoSeccion: number;
  codigoCategoria: number;
  codigoActividad: number;
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoFamilia: number;
  nombreFamilia: string;
  puntaje: number;
  ptjeFormativo: number;
  swPtjeFormativo: boolean;
  total: number;
}

export interface GetListarRegistrarPuntajeTabla4Response {
  idRegistro: number;
  codigoYear: number;
  codigoLocal: string;
  codigoGrado: number;
  codigoSeccion: number;
  codigoCategoria: number;
  codigoActividad: number;
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoEquipo: number;
  nombreEquipo: string;
  puntaje: number;
  ptjeFormativo: number;
  swPtjeFormativo: boolean;
  total: number;
}

export interface GetListarRegistrarPuntajeTabla5Response {
  idRegistro: number;
  codigoYear: number;
  codigoLocal: string;
  codigoGrado: number;
  codigoSeccion: number;
  codigoCategoria: number;
  codigoActividad: number;
  codigoIntegrante: string;
  nombreIntegrante: string;
  codigoEquipo: number;
  nombreEquipo: string;
  observaciones: string;
  fechaRegistro: Date;
  puntaje: number;
  ptjeFormativo: number;
  codigoMotivoMerito: number;
  nombreMotivoMerito: string;
}
