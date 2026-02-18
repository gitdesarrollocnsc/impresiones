import { API_ROUTES } from "../../config/apiConfig";

export function guardarLogLocal(mensaje: string) {
  const fecha = new Date().toLocaleString();
  const log = `[${fecha}] ${mensaje}\n`;

  try {
    // Safari y navegadores sin FileSystem Access API → usar localStorage
    const logsPrevios = localStorage.getItem("frontend_logs") || "";
    localStorage.setItem("frontend_logs", logsPrevios + log);
  } catch (e) {
    console.error("No se pudo guardar el log local:", e);
  }
}

export async function guardarLogFront(mensaje: string) {
  try {
    await fetch(API_ROUTES.LOGS.FRONTLOG, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensaje }),
    });
  } catch (error) {
    console.error("No se pudo enviar el log al servidor:", error);
  }
}
