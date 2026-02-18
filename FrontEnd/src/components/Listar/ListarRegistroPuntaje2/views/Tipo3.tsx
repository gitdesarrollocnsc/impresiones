import { useState } from "react";
import { Check, X, Pencil, Save } from "lucide-react";
import DropdownSearch from "../../../../libreria/componentes/DropdownSearch";
import CheckboxInput from "../../../../libreria/componentes/CheckboxInput";
import TooltipIcon from "../../../../libreria/componentes/TooltipIcon";

import {
  postRegistrarRegistroPuntaje,
  putActualizarRegistroPuntaje,
} from "../../../../services/RegistroPuntajeService";

/* =========================
   THEAD TIPO 3
   ========================= */
function Thead() {
  return (
    <tr>
      <th className="px-4 py-2 text-center font-extrabold">Puesto</th>
      <th className="px-4 py-2 text-center font-extrabold">Aula</th>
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
   ROW TIPO 3
   ========================= */
function Row({ item, index, controller }: any) {
  const {
    filtros,
    user,
    disablePermiso,
    listaPuntXPos,
    listaAulaEdit,
    recargar,
    showError,
  } = controller;

  /* ===== estado local fila ===== */
  const [editando, setEditando] = useState(false);
  const [aula, setAula] = useState<any>(null);
  const [swFormativo, setSwFormativo] = useState(false);
  const [total, setTotal] = useState(item.total ?? item.puntaje);

  /* ===== iniciar edición ===== */
  function iniciarEdicion() {
    setEditando(true);

    if (item.codigoGrado > 0 && item.codigoSeccion > 0) {
      setAula({
        value: item.codigoOrden,
        label: item.nombreAula,
        valorextra3: String(item.codigoGrado),
        valorextra4: String(item.codigoSeccion),
      });
      setSwFormativo(item.swPtjeFormativo);
      setTotal(item.total);
    } else {
      setAula(null);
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
    if (!aula?.valorextra3 || !aula?.valorextra4) {
      showError("Seleccionar el aula por favor");
      return;
    }

    const grado = Number(aula.valorextra3);
    const seccion = Number(aula.valorextra4);

    try {
      const data = await postRegistrarRegistroPuntaje({
        codigoLocal: filtros.local.value,
        codigoGrado: grado,
        codigoSeccion: seccion,
        codigoCategoria: Number(filtros.categoria.value),
        codigoActividad: Number(filtros.actividad.value),
        codigoIntegrante: grado === 0 ? "-1" : "",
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
    if (!aula?.valorextra3 || !aula?.valorextra4) {
      showError("Seleccionar el aula por favor");
      return;
    }

    const grado = Number(aula.valorextra3);
    const seccion = Number(aula.valorextra4);

    try {
      const data = await putActualizarRegistroPuntaje({
        idRegistro: item.idRegistro,
        codigoYear: Number(filtros.year.value),
        codigoLocal: filtros.local.value,
        codigoCategoria: Number(filtros.categoria.value),
        codigoActividad: Number(filtros.actividad.value),
        codigoGrado: grado,
        codigoSeccion: seccion,
        orden: item.codigoOrden,
        codigoIntegrante: grado === 0 ? "-1" : item.codigoIntegrante,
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
        <td className="px-4 py-2 text-center">{item.nombreAula}</td>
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
          options={listaAulaEdit}
          value={aula}
          onChange={setAula}
          isClearable={false}
          isSearchable={false}
          disabled={disablePermiso}
        />
      </td>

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
