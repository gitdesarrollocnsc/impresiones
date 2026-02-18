import { useState } from "react";
import { Check, X, Pencil, Save } from "lucide-react";
import DropdownSearch from "../../../../libreria/componentes/DropdownSearch";
import CheckboxInput from "../../../../libreria/componentes/CheckboxInput";
import TooltipIcon from "../../../../libreria/componentes/TooltipIcon";

import type { OptionType } from "../../../../libreria/componentes/DropdownSearch";
import type { GetListarRegistrarPuntajeTabla1Response } from "../../../../models/RegistroPuntaje";

import {
  postRegistrarRegistroPuntaje,
  putActualizarRegistroPuntaje,
} from "../../../../services/RegistroPuntajeService";

/* =========================
   THEAD TIPO 2
   ========================= */
function Thead() {
  return (
    <tr>
      <th className="px-4 py-2 text-center font-extrabold">Puesto</th>
      <th className="px-4 py-2 text-center font-extrabold">Alumno</th>
      <th className="px-4 py-2 text-center font-extrabold">Familia</th>
      <th className="px-4 py-2 text-center font-extrabold">
        Puntaje del Concurso
      </th>
      <th className="px-4 py-2 text-center font-extrabold">
        Puntaje Formativo
      </th>
      <th className="px-4 py-2 text-center font-extrabold">Total</th>
      <th className="px-4 py-2 text-center font-extrabold">Acción</th>
    </tr>
  );
}

/* =========================
   ROW TIPO 2
   ========================= */
function Row({ item, index, controller }: any) {
  const {
    filtros,
    user,
    disablePermiso,
    listaPuntXPos,
    listaAlumnosTipo1,
    recargar,
    showError,
  } = controller;

  /* ===== estado local fila ===== */
  const [editando, setEditando] = useState(false);
  const [alumno, setAlumno] = useState<OptionType | null>(null);
  const [swFormativo, setSwFormativo] = useState(false);
  const [total, setTotal] = useState(item.total ?? item.puntaje);

  /* ===== iniciar edición ===== */
  function iniciarEdicion() {
    setEditando(true);

    if (item.codigoIntegrante) {
      setAlumno({
        value: item.codigoIntegrante,
        label: item.nombreIntegrante,
        valorextra3: item.nombreFamilia,
      });
      setSwFormativo(item.swPtjeFormativo);
      setTotal(item.total);
    } else {
      setAlumno(null);
      setSwFormativo(false);
      setTotal(item.puntaje);
    }
  }

  /* ===== toggle formativo ===== */
  function toggleFormativo(v: boolean) {
    setSwFormativo(v);

    if (v) {
      const p = listaPuntXPos.find((x: any) => x.orden === item.codigoOrden);
      setTotal(item.puntaje + (p?.puntajeFormativo ?? 0));
    } else {
      setTotal(item.puntaje);
    }
  }

  /* ===== guardar (POST) ===== */
  async function guardar() {
    if (!alumno?.value) {
      showError("Seleccionar el alumno por favor");
      return;
    }

    try {
      const data = await postRegistrarRegistroPuntaje({
        codigoLocal: filtros.local.value,
        codigoGrado: Number(filtros.grado.value),
        codigoSeccion: Number(filtros.seccion.value),
        codigoCategoria: Number(filtros.categoria.value),
        codigoActividad: Number(filtros.actividad.value),
        codigoIntegrante: alumno.value.toString(),
        orden: item.codigoOrden,
        puntaje: item.puntaje,
        ptjeFormativo: swFormativo ? item.ptjeFormativo : 0,
        codigoUsuario: user.codigoUsuario,
      });

      if (data.success && data.data?.rpta === 1) {
        recargar();
        setEditando(false);
      } else {
        showError(data.message);
      }
    } catch {
      showError("Error al guardar el puntaje");
    }
  }

  /* ===== actualizar (PUT) ===== */
  async function actualizar() {
    if (!alumno?.value) {
      showError("Seleccionar el alumno por favor");
      return;
    }

    try {
      const data = await putActualizarRegistroPuntaje({
        idRegistro: item.idRegistro,
        codigoYear: Number(filtros.year.value),
        codigoLocal: filtros.local.value,
        codigoCategoria: Number(filtros.categoria.value),
        codigoActividad: Number(filtros.actividad.value),
        codigoGrado: Number(filtros.grado.value),
        codigoSeccion: Number(filtros.seccion.value),
        orden: item.codigoOrden,
        codigoIntegrante: alumno.value.toString(),
        puntaje: item.puntaje,
        ptjeFormativo: swFormativo ? total - item.puntaje : 0,
      });

      if (data.success && data.data?.rpta === 1) {
        recargar();
        setEditando(false);
      } else {
        showError(data.message);
      }
    } catch {
      showError("Error al actualizar el puntaje");
    }
  }

  /* ===== render ===== */
  if (!editando) {
    return (
      <>
        <td className="px-4 py-2 text-center">{item.nombreOrden}</td>
        <td className="px-4 py-2 text-center">{item.nombreIntegrante}</td>
        <td className="px-4 py-2 text-center">{item.nombreFamilia}</td>
        <td className="px-4 py-2 text-center">{item.puntaje}</td>
        <td className="px-4 py-2 text-center">
          {item.swPtjeFormativo ? (
            <Check className="text-green-500 w-6 h-6" />
          ) : (
            <X className="text-red-500 w-6 h-6" />
          )}
        </td>
        <td className="px-4 py-2 text-center">{item.total}</td>
        <td className="px-4 py-2 text-center">
          <button onClick={iniciarEdicion} disabled={disablePermiso}>
            <TooltipIcon
              icon={<Pencil className="text-blue-500 hover:scale-110" />}
              text="Editar"
            />
          </button>
        </td>
      </>
    );
  }

  return (
    <>
      <td className="px-4 py-2 text-center">{item.nombreOrden}</td>

      <td className="px-4 py-2 text-center">
        <DropdownSearch
          options={listaAlumnosTipo1}
          value={alumno}
          onChange={setAlumno}
          isSearchable
          isClearable
          disabled={disablePermiso}
        />
      </td>

      <td className="px-4 py-2 text-center">{alumno?.valorextra3 ?? ""}</td>

      <td className="px-4 py-2 text-center">{item.puntaje}</td>

      <td className="px-4 py-2 text-center">
        <CheckboxInput checked={swFormativo} onChange={toggleFormativo} />
      </td>

      <td className="px-4 py-2 text-center">{total}</td>

      <td className="px-4 py-2 text-center">
        <button
          onClick={() => (item.idRegistro === 0 ? guardar() : actualizar())}
        >
          <TooltipIcon
            icon={<Save className="text-green-600 hover:scale-110" />}
            text="Guardar"
          />
        </button>
        <button onClick={() => setEditando(false)}>
          <TooltipIcon
            icon={<X className="text-red-600 hover:scale-110" />}
            text="Cancelar"
          />
        </button>
      </td>
    </>
  );
}

export default {
  Thead,
  Row,
};
