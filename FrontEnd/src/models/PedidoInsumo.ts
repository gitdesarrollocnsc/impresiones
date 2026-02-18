export interface CatalogItem {
    id: number;
    nombre: string;
}

export interface PedidoDetalleCreate {
    insumoId: number;
    presentacionId: number;
    cantidad: number;
}

export interface PedidoCreateDto {
    userId: number;
    local?: string; 
    detalles: PedidoDetalleCreate[];
}

export interface PedidoList {
    id: number;
    local: string;
    fecha: string;
    solicitadoPor: string;
    swActivo: boolean;
    detalles: {
        id: number;
        pedidoId: number;
        insumoId: number;
        insumo: string;
        presentacionId: number;
        presentacion: string;
        cantidad: number;
    }[];
}
