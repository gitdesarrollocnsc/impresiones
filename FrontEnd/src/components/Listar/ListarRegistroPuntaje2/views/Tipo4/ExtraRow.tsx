import { Save } from "lucide-react";
import DropdownSearch from "../../../../../libreria/componentes/DropdownSearch";
import CheckboxInput from "../../../../../libreria/componentes/CheckboxInput";
import TooltipIcon from "../../../../../libreria/componentes/TooltipIcon";
import { postRegistrarRegistroPuntaje } from "../../../../../services/RegistroPuntajeService";
import { useState } from "react";

export function ExtraRow({ controller }: any) {
  const {
    filtros,
    user,
    disablePermiso,
    listaAlumnos,
    puntajeMerito,
    recargar,
    showError,
  } = controller;

  const [alumno, setAlumno] = useState<any>(null);
  const [formativo, setFormativo] = useState(false);

  const total = formativo
    ? puntajeMerito.puntaje + puntajeMerito.puntajeFormativo
    : puntajeMerito.puntaje;

  async function guardar() {
    if (!alumno?.value) {
      showError("Seleccionar el integrante por favor");
      return;
    }

    try {
      const data = await postRegistrarRegistroPuntaje({
        codigoLocal: filtros.local.value,
        codigoGrado: filtros.grado.value,
        codigoSeccion: filtros.seccion.value,
        codigoCategoria: filtros.categoria.value,
        codigoActividad: filtros.actividad.value,
        codigoIntegrante: alumno.value,
        puntaje: puntajeMerito.puntaje,
        ptjeFormativo: formativo ? puntajeMerito.puntajeFormativo : 0,
        codigoUsuario: user.codigoUsuario,
      });

      if (data.success && data.data?.rpta === 1) {
        recargar();
        setAlumno(null);
        setFormativo(false);
      } else {
        showError(data.message);
      }
    } catch {
      showError("Error al registrar el mérito");
    }
  }

  return (
    <>
      <td className="px-4 py-2 text-center">-</td>

      <td className="px-4 py-2 text-center">
        <DropdownSearch
          options={listaAlumnos}
          value={alumno}
          onChange={setAlumno}
          isSearchable
          isClearable
          disabled={disablePermiso}
        />
      </td>

      <td className="px-4 py-2 text-center">{puntajeMerito.puntaje}</td>

      <td className="px-4 py-2 text-center">
        <CheckboxInput
          checked={formativo}
          onChange={setFormativo}
          disabled={disablePermiso}
        />
      </td>

      <td className="px-4 py-2 text-center">{total}</td>

      <td className="px-4 py-2 text-center">
        <button onClick={guardar} disabled={disablePermiso}>
          <TooltipIcon
            icon={<Save className="text-green-600 hover:scale-110" />}
            text="Guardar"
          />
        </button>
      </td>
    </>
  );
}
