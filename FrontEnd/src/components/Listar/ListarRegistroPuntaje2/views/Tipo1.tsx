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

type Props = {
  item: GetListarRegistrarPuntajeTabla1Response;
  index: number;
  controller: any; // viene del useRegistroPuntajeController
};

/**
 * ===== THEAD TIPO 1 =====
 * Equivalente a renderThead cuando tipoVista == 1
 */
function Thead() {
  return (
    <tr>
      <th className="px-4 py-2 text-center font-extrabold">Puesto</th>
      <th className="px-4 py-2 text-center font-extrabold">Alumno</th>
      <th className="px-4 py-2 text-center font-extrabold">Aula</th>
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

/**
 * ===== ROW TIPO 1 =====
 * Reemplaza COMPLETO el bloque:
 * if (tipoVista == 1) { ... }
 */
function Row({ item, index, controller }: Props) {
  const { filtros, user, disablePermiso, listaPuntXPos, recargar, showError } =
    controller;

  /** ============================
   * ESTADO LOCAL DE LA FILA
   * ============================ */

  const [editando, setEditando] = useState(false);
  const [alumno, setAlumno] = useState<OptionType | null>(null);
  const [swFormativo, setSwFormativo] = useState<boolean>(false);
  const [total, setTotal] = useState<number>(item.total ?? item.puntaje);

  /** ============================
   * ENTRAR EN MODO EDICIÓN
   * ============================ */
  function iniciarEdicion() {
    setEditando(true);

    if (item.codigoIntegrante) {
      setAlumno({
        value: item.codigoIntegrante,
        label: item.nombreIntegrante,
        valorextra1: item.nombreAula,
        valorextra3: item.nombreFamilia,
        valorextra4: String(item.codigoGrado),
        valorextra5: String(item.codigoSeccion),
      });
      setSwFormativo(item.swPtjeFormativo);
      setTotal(item.total);
    } else {
      setSwFormativo(false);
      setTotal(item.puntaje);
    }
  }

  /** ============================
   * GUARDAR (POST)
   * ============================ */
  async function guardar() {
    if (!alumno?.value) {
      showError("Seleccionar el alumno por favor");
      return;
    }

    try {
      const data = await postRegistrarRegistroPuntaje({
        codigoLocal: filtros.local.value,
        codigoGrado: Number(alumno.valorextra4),
        codigoSeccion: Number(alumno.valorextra5),
        codigoCategoria: Number(filtros.categoria.value),
        codigoActividad: Number(filtros.actividad.value),
        codigoIntegrante: alumno.value.toString() ?? "",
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

  /** ============================
   * ACTUALIZAR (PUT)
   * ============================ */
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
        codigoGrado: Number(alumno.valorextra4),
        codigoSeccion: Number(alumno.valorextra5),
        orden: item.codigoOrden,
        codigoIntegrante: alumno.value.toString() ?? "",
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

  /** ============================
   * CALCULAR TOTAL
   * ============================ */
  function toggleFormativo(v: boolean) {
    setSwFormativo(v);

    if (v) {
      const p = listaPuntXPos.find((x: any) => x.orden === item.codigoOrden);
      setTotal(item.puntaje + (p?.puntajeFormativo ?? 0));
    } else {
      setTotal(item.puntaje);
    }
  }

  /** ============================
   * RENDER
   * ============================ */

  if (!editando) {
    return (
      <>
        <td className="px-4 py-2 text-center">{item.nombreOrden}</td>
        <td className="px-4 py-2 text-center">{item.nombreIntegrante}</td>
        <td className="px-4 py-2 text-center">{item.nombreAula}</td>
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
          options={controller.listaAlumnosTipo1}
          value={alumno}
          onChange={setAlumno}
          isSearchable
          isClearable
          disabled={disablePermiso}
        />
      </td>

      <td className="px-4 py-2 text-center">{alumno?.valorextra1 ?? ""}</td>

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

export { Thead, Row };
