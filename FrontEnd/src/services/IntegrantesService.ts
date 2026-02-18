import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type { GetListarPuntajeXPosicionesResponse } from "../models/PuntajeXPosicion";

export function getListarPuntajeXPos(codigoCategoria?: number) {
  return http.get<GetListarPuntajeXPosicionesResponse[]>(
    API_ROUTES.PUNTAJE.LISTA_PUNTAJEXPOS,
    { codigoCategoria }
  );
}
