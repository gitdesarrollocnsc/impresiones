import { API_ROUTES } from "../config/apiConfig";
import { http } from "../libreria/network/http";
import type { menuModel } from "../models/Menu";

export function getMenu(CodigoGrupo: number) {
    return http.post<menuModel[]>(API_ROUTES.MENU.LISTA_MENU, { CodigoGrupo });
}
