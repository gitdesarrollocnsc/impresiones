import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import ModalPedidoInsumo from "../components/Modal/Edicion/ModalPedidoInsumo";
import Table from "../libreria/componentes/Table";
import { listarPedidos } from "../services/PedidoInsumoService";
import type { PedidoList } from "../models/PedidoInsumo";

export default function PedidosInsumos() {
    const { user } = useAuth();

    const [openNuevo, setOpenNuevo] = useState(false);
    const [data, setData] = useState<PedidoList[]>([]);
    const [loading, setLoading] = useState(false);

    // Modal de "Ver Detalles"
    const [openDetalles, setOpenDetalles] = useState(false);
    const [pedidoSel, setPedidoSel] = useState<PedidoList | null>(null);

    const refresh = async () => {
        if (!user) return;
        try {
        setLoading(true);
        const r = await listarPedidos(user.id);
        setData(r);
        } catch (e: any) {
        console.error("Error listarPedidos:", e);
        alert(e?.message?.trim() ? e.message : "Error al listar pedidos");
        } finally {
        setLoading(false);
        }
    };

    useEffect(() => {
        refresh();
    }, [user?.id]);

    const fechaCorta = (iso: any) => {
        if (!iso) return "-";
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return "-";
        return d.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        });
    };

    const abrirDetalles = (p: PedidoList) => {
        setPedidoSel(p);
        setOpenDetalles(true);
    };

    const cerrarDetalles = () => {
        setOpenDetalles(false);
        setPedidoSel(null);
    };

    // Para mostrar el nro de items (si detalles viene null)
    const itemsCount = useMemo(() => {
        return (p: PedidoList) => p.detalles?.length ?? 0;
    }, []);

    if (!user) return null;

    return (
        <div className="w-full">
        <div className="mx-auto w-full max-w-6xl px-3 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <h1 className="text-2xl sm:text-3xl font-semibold text-gray-800">
                Registro de Pedidos de Insumos
            </h1>

            <button
                onClick={() => setOpenNuevo(true)}
                className="w-full sm:w-auto rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
                Agregar Pedido
            </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4">
            {loading ? (
                <div className="text-gray-600">Cargando...</div>
            ) : (
                <Table
                className="shadow-none border-0"
                thead={
                    <thead>
                    <tr>
                        <th className="p-2">Id</th>
                        <th className="p-2">Local</th>
                        <th className="p-2">Fecha</th>
                        <th className="p-2">Solicitado por</th>
                        <th className="p-2 text-center">Items</th>
                        <th className="p-2 text-center">Acciones</th>
                    </tr>
                    </thead>
                }
                data={data}
                renderRow={(p: PedidoList) => (
                    <tr key={p.id}>
                    <td className="p-2 text-center">{p.id}</td>
                    <td className="p-2">{p.local}</td>
                    {/* SOLO FECHA, SIN HORA */}
                    <td className="p-2">{fechaCorta(p.fecha)}</td>
                    <td className="p-2">{p.solicitadoPor}</td>
                    <td className="p-2 text-center">{itemsCount(p)}</td>
                    <td className="p-2 text-center">
                        <button
                        onClick={() => abrirDetalles(p)}
                        className="rounded bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700"
                        >
                        Ver Detalles
                        </button>
                    </td>
                    </tr>
                )}
                />
            )}
        </div>

        {/* MODAL NUEVO PEDIDO */}
        <ModalPedidoInsumo
            open={openNuevo}
            onClose={() => setOpenNuevo(false)}
            userId={user.id}
            usuarioNombre={user.nombre}
            localUsuario={user.local}
            rolUsuario={user.rol}
            onSaved={refresh}
        />

        {/* MODAL VER DETALLES */}
        {openDetalles && pedidoSel && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3">
            <div className="w-full max-w-3xl rounded-xl bg-white p-4 shadow-lg">
                <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                    Detalle del Pedido #{pedidoSel.id}
                    </h2>
                    <p className="text-sm text-gray-600">
                    {pedidoSel.local} · {fechaCorta(pedidoSel.fecha)} · {pedidoSel.solicitadoPor}
                    </p>
                </div>

                    <button
                    onClick={cerrarDetalles}
                    className="rounded bg-gray-200 px-3 py-1.5 text-gray-800 hover:bg-gray-300"
                    >
                    Cerrar
                    </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-50">
                        <th className="p-2 text-left border-b">Nro</th>
                        <th className="p-2 text-left border-b">Descripción del Pedido</th>
                        <th className="p-2 text-left border-b">Tipo de Presentación</th>
                        <th className="p-2 text-center border-b">Cantidad</th>
                        </tr>
                    </thead>

                    <tbody>
                        {(pedidoSel.detalles ?? []).length === 0 ? (
                        <tr>
                            <td className="p-3 text-gray-600" colSpan={4}>
                            No hay detalles para este pedido.
                            </td>
                        </tr>
                        ) : (
                        (pedidoSel.detalles ?? []).map((d: any, idx: number) => (
                            <tr key={idx} className="border-b">
                            <td className="p-2">{idx + 1}</td>
                            <td className="p-2">
                                {/* Ajusta el nombre según tu modelo real */}
                                {d.descripcion ?? d.insumoNombre ?? d.insumo ?? "-"}
                            </td>
                            <td className="p-2">
                                {/* Ajusta el nombre según tu modelo real */}
                                {d.presentacion ?? d.presentacionNombre ?? "-"}
                            </td>
                            <td className="p-2 text-center">{d.cantidad ?? 0}</td>
                            </tr>
                        ))
                        )}
                    </tbody>
                    </table>
                </div>

                <div className="mt-4 flex justify-end">
                    <button
                    onClick={cerrarDetalles}
                    className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                    Cerrar
                    </button>
                </div>
                </div>
            </div>
            )}
        </div>
        </div>
    );
}
