import React, { useEffect, useMemo, useState } from "react";
import Table from "../../../libreria/componentes/Table";
import {
  crearPedido,
  listarInsumos,
  listarPresentaciones,
} from "../../../services/PedidoInsumoService";
import type {
  CatalogItem,
  PedidoCreateDto,
  PedidoDetalleCreate,
} from "../../../models/PedidoInsumo";

import { X, Pencil, Trash2, Plus, Clock, Save } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  userId: number;
  usuarioNombre: string;
  localUsuario: string; // PRIMARIA / SECUNDARIA / TODOS
  rolUsuario: string; // AUX / ADMIN
  onSaved?: () => void;
};

const LOCALES = ["PRIMARIA", "SECUNDARIA"];

export default function ModalPedidoInsumo({
  open,
  onClose,
  userId,
  usuarioNombre,
  localUsuario,
  rolUsuario,
  onSaved,
}: Props) {
  const [local, setLocal] = useState("PRIMARIA");
  const [operario, setOperario] = useState("");

  const [insumos, setInsumos] = useState<CatalogItem[]>([]);
  const [presentaciones, setPresentaciones] = useState<CatalogItem[]>([]);
  const [loadingCats, setLoadingCats] = useState(false);

  const [items, setItems] = useState<PedidoDetalleCreate[]>([]);

  // ✅ Nuevo item VACÍO (sin primera opción)
  const [nuevo, setNuevo] = useState<PedidoDetalleCreate>({
    insumoId: 0,
    presentacionId: 0,
    cantidad: 0,
  });

  const [saving, setSaving] = useState(false);

  const esAdmin =
    (rolUsuario || "").toUpperCase() === "ADMIN" ||
    (localUsuario || "").toUpperCase() === "TODOS";

  useEffect(() => {
    if (!open) return;

    setOperario(usuarioNombre || "");

    // local automático
    if (esAdmin) setLocal("PRIMARIA");
    else setLocal((localUsuario || "PRIMARIA").toUpperCase());

    // cargar catálogos + reset
    (async () => {
      try {
        setLoadingCats(true);
        const [i, p] = await Promise.all([listarInsumos(), listarPresentaciones()]);
        setInsumos(i);
        setPresentaciones(p);
        setItems([]);
        setNuevo({ insumoId: 0, presentacionId: 0, cantidad: 0 });
      } catch (e: any) {
        console.error(e);
        alert(e?.message?.trim() ? e.message : "Error cargando catálogos");
      } finally {
        setLoadingCats(false);
      }
    })();
  }, [open]);

  const fechaTexto = useMemo(() => {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${dd}/${mm}/${yy} - ${hh}:${mi}`;
  }, [open]);

  if (!open) return null;

  const updateItem = (idx: number, patch: Partial<PedidoDetalleCreate>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const removeItem = (idx: number) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const validarItem = (it: PedidoDetalleCreate) => {
    if (!it.insumoId) return "Selecciona un producto.";
    if (!it.presentacionId) return "Selecciona una presentación.";
    if (!it.cantidad || it.cantidad <= 0) return "Ingresa una cantidad válida.";
    return "";
  };

  const addNuevo = () => {
    const msg = validarItem(nuevo);
    if (msg) {
      alert(msg);
      return;
    }

    // evitar duplicados exactos (producto + presentación)
    const dup = items.some(
      (x) => x.insumoId === nuevo.insumoId && x.presentacionId === nuevo.presentacionId
    );
    if (dup) {
      alert("Ese producto con esa presentación ya fue agregado.");
      return;
    }

    setItems((prev) => [...prev, { ...nuevo, cantidad: Number(nuevo.cantidad) }]);
    setNuevo({ insumoId: 0, presentacionId: 0, cantidad: 0 });
  };

  const grabar = async () => {
    if (loadingCats) return;
    if (!userId) return alert("Sesión inválida.");

    if (!local.trim()) return alert("Local es obligatorio.");
    if (items.length === 0) return alert("Agrega al menos 1 item.");

    for (const it of items) {
      const msg = validarItem(it);
      if (msg) return alert(`Revisa los items. ${msg}`);
    }

    const dto: PedidoCreateDto = {
      userId,
      local: esAdmin ? local : undefined,
      detalles: items.map((x) => ({
        insumoId: Number(x.insumoId),
        presentacionId: Number(x.presentacionId),
        cantidad: Number(x.cantidad),
      })),
    };

    try {
      setSaving(true);
      await crearPedido(dto);
      onSaved?.();
      onClose();
    } catch (e: any) {
      console.error(e);
      alert(e?.message?.trim() ? e.message : "Error al grabar");
    } finally {
      setSaving(false);
    }
  };

  // estilos de botones de icono (como tu maqueta)
  const iconBtnBase =
    "inline-flex items-center justify-center rounded-md p-2 transition";
  const iconBtnBlue = `${iconBtnBase} text-blue-600 hover:bg-blue-50`;
  const iconBtnRed = `${iconBtnBase} text-red-600 hover:bg-red-50`;
  const iconBtnGray = `${iconBtnBase} text-gray-500 hover:bg-gray-100`;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 p-3 sm:p-4">
      {/* ✅ Contenedor con scroll si no entra en altura */}
      <div className="h-full w-full overflow-y-auto flex items-center justify-center">
        <div className="w-full max-w-5xl rounded-lg bg-white shadow-lg">
          <div className="flex items-center justify-between border-b px-4 sm:px-6 py-3 sm:py-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              Agregar Pedido
            </h2>
            <button onClick={onClose} className={iconBtnGray} title="Cerrar" type="button">
              <X size={18} />
            </button>
          </div>

          <div className="px-4 sm:px-6 py-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Local</label>

                {esAdmin ? (
                  <select
                    className="mt-1 w-full rounded border px-3 py-2"
                    value={local}
                    onChange={(e) => setLocal(e.target.value)}
                  >
                    {LOCALES.map((x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="mt-1 w-full rounded border px-3 py-2 bg-gray-100 text-gray-700"
                    value={local}
                    disabled
                    readOnly
                  />
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Operario</label>
                <input
                  className="mt-1 w-full rounded border px-3 py-2 bg-gray-100 text-gray-700"
                  value={operario}
                  disabled
                  readOnly
                />
              </div>
            </div>

            <div className="text-sm text-gray-600 flex items-center gap-2">
              <Clock size={16} className="text-gray-500" />
              <span className="font-medium">Fecha y Hora de Solicitud:</span> {fechaTexto}
            </div>

            {/* ✅ tabla con scroll horizontal en móvil */}
            <div className="overflow-x-auto">
              <Table
                thead={
                  <thead>
                    <tr>
                      <th className="p-2 whitespace-nowrap">Nro de Item</th>
                      <th className="p-2 whitespace-nowrap">Descripción del Producto</th>
                      <th className="p-2 whitespace-nowrap">Tipo de Presentación</th>
                      <th className="p-2 whitespace-nowrap">Cantidad</th>

                      <th className="p-2 w-24 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <Pencil size={16} className="text-blue-600" />
                          <Trash2 size={16} className="text-gray-400" />
                        </div>
                      </th>
                    </tr>
                  </thead>
                }
                data={items}
                renderRow={(item, idx) => (
                  <tr key={`${item.insumoId}-${item.presentacionId}-${idx}`}>
                    <td className="p-2 text-center whitespace-nowrap">{idx + 1}</td>

                    <td className="p-2 min-w-[220px]">
                      <select
                        className="w-full rounded border px-2 py-1"
                        value={item.insumoId || 0}
                        onChange={(e) =>
                          updateItem(idx, { insumoId: Number(e.target.value) })
                        }
                      >
                        <option value={0}>Seleccionar…</option>
                        {insumos.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.nombre}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="p-2 min-w-[220px]">
                      <select
                        className="w-full rounded border px-2 py-1"
                        value={item.presentacionId || 0}
                        onChange={(e) =>
                          updateItem(idx, { presentacionId: Number(e.target.value) })
                        }
                      >
                        <option value={0}>Seleccionar…</option>
                        {presentaciones.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.nombre}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="p-2 min-w-[120px]">
                      <input
                        type="number"
                        className="w-full rounded border px-2 py-1"
                        value={item.cantidad ?? 0}
                        min={1}
                        onChange={(e) =>
                          updateItem(idx, { cantidad: Number(e.target.value) })
                        }
                      />
                    </td>

                    <td className="p-2 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <button className={iconBtnBlue} title="Editar" type="button">
                          <Pencil size={18} />
                        </button>

                        <button
                          className={iconBtnRed}
                          onClick={() => removeItem(idx)}
                          title="Eliminar"
                          type="button"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
                extraRow={
                  <>
                    <td className="p-2 text-center whitespace-nowrap">*</td>

                    <td className="p-2 min-w-[220px]">
                      <select
                        className="w-full rounded border px-2 py-1"
                        value={nuevo.insumoId}
                        onChange={(e) =>
                          setNuevo((p) => ({ ...p, insumoId: Number(e.target.value) }))
                        }
                      >
                        <option value={0}></option>
                        {insumos.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.nombre}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="p-2 min-w-[220px]">
                      <select
                        className="w-full rounded border px-2 py-1"
                        value={nuevo.presentacionId}
                        onChange={(e) =>
                          setNuevo((p) => ({
                            ...p,
                            presentacionId: Number(e.target.value),
                          }))
                        }
                      >
                        <option value={0}></option>
                        {presentaciones.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.nombre}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="p-2 min-w-[120px]">
                      <input
                        type="number"
                        className="w-full rounded border px-2 py-1"
                        value={nuevo.cantidad || ""}
                        min={1}
                        onChange={(e) =>
                          setNuevo((p) => ({ ...p, cantidad: Number(e.target.value) }))
                        }
                      />
                    </td>

                    <td className="p-2 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          className={`${iconBtnBlue} border border-blue-200`}
                          onClick={addNuevo}
                          title="Agregar"
                          type="button"
                          disabled={loadingCats}
                        >
                          <Plus size={18} />
                        </button>

                        <button className={iconBtnGray} type="button" disabled title="Eliminar">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </>
                }
              />
            </div>

            {/* ✅ botones apilados en móvil */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
              <button
                onClick={onClose}
                className="w-full sm:w-auto rounded border px-6 py-2 text-gray-700 hover:bg-gray-50"
                type="button"
              >
                Cancelar
              </button>

              <button
                onClick={grabar}
                disabled={saving || loadingCats}
                className="w-full sm:w-auto rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700 disabled:opacity-60 inline-flex items-center justify-center gap-2"
                type="button"
              >
                <Save size={18} />
                {saving ? "Grabando..." : "Grabar"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}