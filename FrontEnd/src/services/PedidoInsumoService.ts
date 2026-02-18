import type { CatalogItem, PedidoCreateDto, PedidoList } from "../models/PedidoInsumo";

const API = import.meta.env.VITE_API_URL;

    async function readError(r: Response) {
    try {
        const txt = await r.text();
        return txt || `HTTP ${r.status}`;
    } catch {
        return `HTTP ${r.status}`;
    }
}

export async function listarPedidos(userId: number): Promise<PedidoList[]> {
    const r = await fetch(`${API}/api/pedido?userId=${userId}`);
    if (!r.ok) throw new Error(await readError(r));
    return r.json();
}

export async function crearPedido(dto: PedidoCreateDto): Promise<{ ok: boolean; pedidoId: number }> {
    const r = await fetch(`${API}/api/pedido`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });
    if (!r.ok) throw new Error(await readError(r));
    return r.json();
}

export async function listarInsumos(): Promise<CatalogItem[]> {
    const r = await fetch(`${API}/api/catalogos/insumos`);
    if (!r.ok) throw new Error(await readError(r));
    return r.json();
}

export async function listarPresentaciones(): Promise<CatalogItem[]> {
    const r = await fetch(`${API}/api/catalogos/presentaciones`);
    if (!r.ok) throw new Error(await readError(r));
    return r.json();
}