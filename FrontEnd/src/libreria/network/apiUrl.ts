const BASE = import.meta.env.VITE_API_URL as string;

export function apiUrl(path: string) {
    if (!BASE) throw new Error("VITE_API_URL no está definido");
    const p = path.startsWith("/") ? path : `/${path}`;
    return `${BASE}${p}`;
}