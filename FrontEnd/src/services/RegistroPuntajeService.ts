import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  DeleteBorrarRegistroPuntaje,
  DeleteBorrarRegistroPuntajeResponse,
  GetListarRegistrarPuntaje,
  GetListarRegistrarPuntajeResponse,
  GetListarRegistrarPuntajeTabla1Response,
  GetListarRegistrarPuntajeTabla2Response,
  GetListarRegistrarPuntajeTabla3Response,
  GetListarRegistrarPuntajeTabla4Response,
  GetListarRegistrarPuntajeTabla5Response,
  PostRegistrarRegistroPuntaje,
  PostRegistrarRegistroPuntajeResponse,
  PutActualizarRegistroPuntaje,
  PutActualizarRegistroPuntajeResponse,
} from "../models/RegistroPuntaje";

export function getListarRegistroPuntaje(
  getListarRegistrarPuntaje: GetListarRegistrarPuntaje
) {
  const codigoYear = getListarRegistrarPuntaje.codigoYear;
  const codigoLocal = getListarRegistrarPuntaje.codigoLocal;
  const codigoGrado = getListarRegistrarPuntaje.codigoGrado;
  const codigoSeccion = getListarRegistrarPuntaje.codigoSeccion;
  const codigoCategoria = getListarRegistrarPuntaje.codigoCategoria;
  const codigoActividad = getListarRegistrarPuntaje.codigoActividad;

  return http.get<GetListarRegistrarPuntajeResponse[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJE,
    {
      codigoYear,
      codigoLocal,
      codigoGrado,
      codigoSeccion,
      codigoCategoria,
      codigoActividad,
    }
  );
}

export function postRegistrarRegistroPuntaje(
  postRegistrarRegistroPuntaje: PostRegistrarRegistroPuntaje
) {
  return http.post<PostRegistrarRegistroPuntajeResponse>(
    API_ROUTES.PUNTAJE.REGISTRAR_PUNTAJE,
    postRegistrarRegistroPuntaje
  );
}

export function putActualizarRegistroPuntaje(
  putActualizarRegistroPuntaje: PutActualizarRegistroPuntaje
) {
  return http.put<PutActualizarRegistroPuntajeResponse>(
    API_ROUTES.PUNTAJE.ACTUALIZAR_PUNTAJE,
    putActualizarRegistroPuntaje
  );
}

export function deleteBorrarRegistroPuntaje(
  deleteBorrarRegistroPuntaje: DeleteBorrarRegistroPuntaje
) {
  return http.delete<DeleteBorrarRegistroPuntajeResponse>(
    API_ROUTES.PUNTAJE.ELIMINAR_PUNTAJE,
    deleteBorrarRegistroPuntaje
  );
}

export function getListarRegistroPuntajeTabla1(
  getListarRegistrarPuntaje: GetListarRegistrarPuntaje
) {
  const codigoYear = getListarRegistrarPuntaje.codigoYear;
  const codigoLocal = getListarRegistrarPuntaje.codigoLocal;
  const codigoGrado = getListarRegistrarPuntaje.codigoGrado;
  const codigoSeccion = getListarRegistrarPuntaje.codigoSeccion;
  const codigoCategoria = getListarRegistrarPuntaje.codigoCategoria;
  const codigoActividad = getListarRegistrarPuntaje.codigoActividad;

  return http.get<GetListarRegistrarPuntajeTabla1Response[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJE_TABLA1,
    {
      codigoYear,
      codigoLocal,
      codigoGrado,
      codigoSeccion,
      codigoCategoria,
      codigoActividad,
    }
  );
}

export function getListarRegistroPuntajeTabla2(
  getListarRegistrarPuntaje: GetListarRegistrarPuntaje
) {
  const codigoYear = getListarRegistrarPuntaje.codigoYear;
  const codigoLocal = getListarRegistrarPuntaje.codigoLocal;
  const codigoGrado = getListarRegistrarPuntaje.codigoGrado;
  const codigoSeccion = getListarRegistrarPuntaje.codigoSeccion;
  const codigoCategoria = getListarRegistrarPuntaje.codigoCategoria;
  const codigoActividad = getListarRegistrarPuntaje.codigoActividad;

  return http.get<GetListarRegistrarPuntajeTabla2Response[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJE_TABLA2,
    {
      codigoYear,
      codigoLocal,
      codigoGrado,
      codigoSeccion,
      codigoCategoria,
      codigoActividad,
    }
  );
}

export function getListarRegistroPuntajeTabla3(
  getListarRegistrarPuntaje: GetListarRegistrarPuntaje
) {
  const codigoYear = getListarRegistrarPuntaje.codigoYear;
  const codigoLocal = getListarRegistrarPuntaje.codigoLocal;
  const codigoGrado = getListarRegistrarPuntaje.codigoGrado;
  const codigoSeccion = getListarRegistrarPuntaje.codigoSeccion;
  const codigoCategoria = getListarRegistrarPuntaje.codigoCategoria;
  const codigoActividad = getListarRegistrarPuntaje.codigoActividad;

  return http.get<GetListarRegistrarPuntajeTabla3Response[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJE_TABLA3,
    {
      codigoYear,
      codigoLocal,
      codigoGrado,
      codigoSeccion,
      codigoCategoria,
      codigoActividad,
    }
  );
}

export function getListarRegistroPuntajeTabla4(
  getListarRegistrarPuntaje: GetListarRegistrarPuntaje
) {
  const codigoYear = getListarRegistrarPuntaje.codigoYear;
  const codigoLocal = getListarRegistrarPuntaje.codigoLocal;
  const codigoGrado = getListarRegistrarPuntaje.codigoGrado;
  const codigoSeccion = getListarRegistrarPuntaje.codigoSeccion;
  const codigoCategoria = getListarRegistrarPuntaje.codigoCategoria;
  const codigoActividad = getListarRegistrarPuntaje.codigoActividad;

  return http.get<GetListarRegistrarPuntajeTabla4Response[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJE_TABLA4,
    {
      codigoYear,
      codigoLocal,
      codigoGrado,
      codigoSeccion,
      codigoCategoria,
      codigoActividad,
    }
  );
}

export function getListarRegistroPuntajeTabla5(
  getListarRegistrarPuntaje: GetListarRegistrarPuntaje
) {
  const codigoYear = getListarRegistrarPuntaje.codigoYear;
  const codigoLocal = getListarRegistrarPuntaje.codigoLocal;
  const codigoGrado = getListarRegistrarPuntaje.codigoGrado;
  const codigoSeccion = getListarRegistrarPuntaje.codigoSeccion;
  const codigoCategoria = getListarRegistrarPuntaje.codigoCategoria;
  const codigoActividad = getListarRegistrarPuntaje.codigoActividad;

  return http.get<GetListarRegistrarPuntajeTabla5Response[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJE_TABLA5,
    {
      codigoYear,
      codigoLocal,
      codigoGrado,
      codigoSeccion,
      codigoCategoria,
      codigoActividad,
    }
  );
}
