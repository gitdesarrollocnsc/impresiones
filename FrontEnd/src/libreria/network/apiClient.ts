import axios from "axios";
import { guardarLogFront } from "./logHelper";

const BASE_URL = import.meta.env.VITE_API_URL;

// ======================================
//        AXIOS CLIENT PRINCIPAL
// ======================================
export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// ======================================
//      SAFE JSON para evitar errores
// ======================================
function safeJson(value: any) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "(no serializable)";
  }
}

// ======================================
//   INTERCEPTOR DE RESPUESTA (CORREGIDO)
// ======================================
apiClient.interceptors.response.use(
  (response) => {
    const data = response.data;

    // Caso ApiResponse<T> → devolvemos todo el objeto sin modificarlo
    if (data && typeof data === "object" && "success" in data) {
      return data;
    }

    return data;
  },

  async (error) => {
    const cfg = error.config || {};
    const url = cfg.url || "(URL desconocida)";

    const mensaje = `
      Error HTTP:
      URL: ${url}
      Status: ${error.response?.status}
      Respuesta: ${safeJson(error.response?.data)}
      Payload: ${safeJson(cfg.data)}
      Params: ${safeJson(cfg.params)}
      `.trim();

    await guardarLogFront(mensaje);
    return Promise.reject(error);
  }
);

export default apiClient;

/*
import axios from "axios";
import { guardarLogFront } from "./logHelper";

export const apiClient = axios.create({
  withCredentials: true,
});

// Interceptor centralizado
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config || {};
    const url = config.url || "(url desconocida)";
    const payload = config.data ? JSON.parse(config.data) : null;
    const params = config.params ?? null;

    let mensaje = "";

    if (error.response) {
      mensaje = `Error ${error.response.status} (${
        error.response.statusText
      }) en ${url}\nRespuesta: ${JSON.stringify(
        error.response.data
      )}\nPayload: ${JSON.stringify(payload)}\nParams: ${JSON.stringify(
        params
      )}`;
    } else if (error.request) {
      mensaje = `No hubo respuesta del backend. URL: ${url}\nPayload: ${JSON.stringify(
        payload
      )}`;
    } else {
      mensaje = `Error al preparar la petición: ${
        error.message
      }\nPayload: ${JSON.stringify(payload)}`;
    }

    await guardarLogFront(mensaje);
    return Promise.reject(error);
  }
);
*/
