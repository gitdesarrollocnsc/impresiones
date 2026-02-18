import { useState } from "react";
import { Pencil, Save, X, Trash2, Check } from "lucide-react";
import DropdownSearch from "../../../../../libreria/componentes/DropdownSearch";
import CheckboxInput from "../../../../../libreria/componentes/CheckboxInput";
import TooltipIcon from "../../../../../libreria/componentes/TooltipIcon";
import {
  putActualizarRegistroPuntaje,
  deleteBorrarRegistroPuntaje,
} from "../../../../../services/RegistroPuntajeService";

export function Row({ item, index, controller }: any) {
  const {
    filtros,
    user,
    disablePermiso,
    listaAlumnos,
    recargar,
    confirmar,
    showError,
  } = controller;

  const [edit, setEdit] = useState(false);
  const [alumno, setAlumno] = useState<any>(null);
  const [formativo, setFormativo] = useState(item.swPtjeFormativo);

  const total = formativo ? item.puntaje + item.ptjeFormativo : item.puntaje;

  function iniciar() {
    setEdit(true);
    setAlumno({
      value: item.codigoIntegrante,
      label: item.nombreIntegrante,
    });
  }

  async function actualizar() {
    if (!alumno?.value) {
      showError("Seleccionar el alumno");
      return;
    }

    try {
      const data = await putActualizarRegistroPuntaje({
        idRegistro: item.idRegistro,
        codigoYear: filtros.year.value,
        codigoLocal: filtros.local.value,
        codigoCategoria: filtros.categoria.value,
        codigoActividad: filtros.actividad.value,
        codigoGrado: filtros.grado.value,
        codigoSeccion: filtros.seccion.value,
        codigoIntegrante: alumno.value,
        puntaje: item.puntaje,
        ptjeFormativo: formativo ? total - item.puntaje : 0,
      });

      if (data.success && data.data?.rpta === 1) {
        recargar();
        setEdit(false);
      } else {
        showError(data.message);
      }
    } catch {
      showError("Error al actualizar");
    }
  }

  function eliminar() {
    confirmar(() =>
      deleteBorrarRegistroPuntaje({ idRegistro: item.idRegistro })
    );
  }

  if (!edit) {
    return (
      <>
        <td className="px-4 py-2 text-center">{index + 1}</td>
        <td className="px-4 py-2 text-center">{item.nombreIntegrante}</td>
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
          <button onClick={iniciar} disabled={disablePermiso}>
            <TooltipIcon icon={<Pencil />} text="Editar" />
          </button>
          <button onClick={eliminar} disabled={disablePermiso}>
            <TooltipIcon icon={<Trash2 />} text="Eliminar" />
          </button>
        </td>
      </>
    );
  }

  return (
    <>
      <td className="px-4 py-2 text-center">{index + 1}</td>

      <td className="px-4 py-2 text-center">
        <DropdownSearch
          options={listaAlumnos}
          value={alumno}
          onChange={setAlumno}
        />
      </td>

      <td className="px-4 py-2 text-center">{item.puntaje}</td>

      <td className="px-4 py-2 text-center">
        <CheckboxInput checked={formativo} onChange={setFormativo} />
      </td>

      <td className="px-4 py-2 text-center">{total}</td>

      <td className="px-4 py-2 text-center">
        <button onClick={actualizar}>
          <TooltipIcon icon={<Save />} text="Guardar" />
        </button>
        <button onClick={() => setEdit(false)}>
          <TooltipIcon icon={<X />} text="Cancelar" />
        </button>
      </td>
    </>
  );
}
