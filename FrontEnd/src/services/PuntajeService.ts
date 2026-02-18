import { API_ROUTES } from "../config/apiConfig";
import type {
  GetListarPuntajeXPosicionesResponse,
  PostRegistrarPuntajeXPosicionResponse,
  PutActualizarPuntajeXPosicionResponse,
} from "../models/PuntajeXPosicion";
import type {
  DeleteEliminarPuntajeXMerito,
  DeleteEliminarPuntajeXMeritoResponse,
  DeleteEliminarPuntajeXPosicion,
  DeleteEliminarPuntajeXPosicionResponse,
  GetListarPuntajeXMeritoResponse,
  PostRegistrarPuntajeXMeritoResponse,
  PutActualizarPuntajeXMerito,
  PutActualizarPuntajeXMeritoResponse,
} from "../models/PuntajeXMerito";
import { http } from "../libreria/network/http";

export function getListarPuntajeXPos(
  codigoYear?: number,
  codigoLocal?: string,
  codigoCategoria?: number
) {
  return http.get<GetListarPuntajeXPosicionesResponse[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJEXPOS,
    { codigoYear, codigoLocal, codigoCategoria }
  );
}

export function getListarPuntajeXMer(
  codigoYear?: number,
  codigoLocal?: string
) {
  return http.get<GetListarPuntajeXMeritoResponse[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJEXMER,
    { codigoYear, codigoLocal }
  );
}

export function postRegistrarPuntajXPos(payload: {
  codigoLocal: string;
  codigoCategoria: number;
  puntaje: number;
  puntajeFormativo: number;
  codigoUsuario: number;
}) {
  return http.post<PostRegistrarPuntajeXPosicionResponse>(
    API_ROUTES.PUNTAJE.REGISTRAR_PUNTAJEXPOS,
    payload
  );
}

export function postRegistrarPuntajXMer(payload: {
  codigoLocal: string;
  codigoCategoria: number;
  puntaje: number;
  puntajeFormativo: number;
  codigoUsuario: number;
}) {
  return http.post<PostRegistrarPuntajeXMeritoResponse>(
    API_ROUTES.PUNTAJE.REGISTRAR_PUNTAJEXMER,
    payload
  );
}

export function putActualizarPuntajXPos(payload: {
  codigoYear: number;
  codigoLocal: string;
  codigoCategoria: number;
  orden: number;
  puntaje: number;
  puntajeFormativo: number;
}) {
  return http.put<PutActualizarPuntajeXPosicionResponse>(
    API_ROUTES.PUNTAJE.ACTUALIZAR_PUNTAJEXPOS,
    payload
  );
}

export function putActualizarPuntajXMer(payload: PutActualizarPuntajeXMerito) {
  return http.put<PutActualizarPuntajeXMeritoResponse>(
    API_ROUTES.PUNTAJE.ACTUALIZAR_PUNTAJEXMER,
    payload
  );
}

export function deleteEliminarPuntajXPos(
  payload: DeleteEliminarPuntajeXPosicion
) {
  return http.delete<DeleteEliminarPuntajeXPosicionResponse>(
    API_ROUTES.PUNTAJE.ELIMINAR_PUNTAJEXPOS,
    payload
  );
}

export function deleteEliminarPuntajXMer(
  payload: DeleteEliminarPuntajeXMerito
) {
  return http.delete<DeleteEliminarPuntajeXMeritoResponse>(
    API_ROUTES.PUNTAJE.ELIMINAR_PUNTAJEXMER,
    payload
  );
}

export function validaSwDefectoPuntajeXMerito(
  codigoYear: number,
  codigoCategoria: number,
  codigoLocal: string
) {
  return http.get<GetListarPuntajeXMeritoResponse[]>(
    API_ROUTES.PUNTAJE.VALIDA_PUNTAJEXMER,
    { codigoYear, codigoCategoria, codigoLocal }
  );
}
