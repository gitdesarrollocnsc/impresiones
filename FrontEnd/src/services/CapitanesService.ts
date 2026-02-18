import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type {
  DeleteEliminarCapitanes,
  DeleteEliminarCapitanesResponse,
  GetListaCapitanesResponse,
  PostRegistrarCapitanes,
  PostRegistroCapitanesResponse,
  PutActualizarCapitanes,
  PutActualizarCapitanesResponse,
} from "../models/Capitanes";

export function getListarCapitanes(codigoYear?: number) {
  return http.get<GetListaCapitanesResponse[]>(
    API_ROUTES.CAPITANES.LISTA_CAPITANES,
    { codigoYear }
  );
}

export function postRegistrarCapitanes(data: PostRegistrarCapitanes) {
  return http.post<PostRegistroCapitanesResponse>(
    API_ROUTES.CAPITANES.REGISTRAR_CAPITAN,
    data
  );
}

export function putActualizarCapitanes(data: PutActualizarCapitanes) {
  return http.put<PutActualizarCapitanesResponse>(
    API_ROUTES.CAPITANES.ACTUALIZAR_CAPITAN,
    data
  );
}

export function deleteEliminarCapitan(data: DeleteEliminarCapitanes) {
  return http.put<DeleteEliminarCapitanesResponse>(
    API_ROUTES.CAPITANES.ELIMINAR_CAPITAN,
    data
  );
}
