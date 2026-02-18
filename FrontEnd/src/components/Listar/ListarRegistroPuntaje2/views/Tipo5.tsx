import { Pencil, Trash2, Info } from "lucide-react";
import TooltipIcon from "../../../../libreria/componentes/TooltipIcon";

export function Thead() {
  return (
    <tr>
      <th className="px-4 py-2 text-center font-extrabold">N°</th>
      <th className="px-4 py-2 text-center font-extrabold">Alumno</th>
      <th className="px-4 py-2 text-center font-extrabold">
        Motivo del Mérito
      </th>
      <th className="px-4 py-2 text-center font-extrabold">Fecha</th>
      <th className="px-4 py-2 text-center font-extrabold">Acción</th>
    </tr>
  );
}

export function Row({ item, index, controller }: any) {
  const {
    paginaT,
    registrosPorPagina,
    disablePermiso,
    abrirModalTipo5,
    confirmarEliminar,
  } = controller;

  const numero = (paginaT - 1) * registrosPorPagina + index + 1;

  return (
    <>
      <td className="px-4 py-2 text-center">{numero}</td>
      <td className="px-4 py-2 text-center">{item.nombreIntegrante}</td>
      <td className="px-4 py-2 text-center">{item.nombreMotivoMerito}</td>
      <td className="px-4 py-2 text-center">{item.fechaRegistro}</td>
      <td className="px-4 py-2 text-center">
        {disablePermiso ? (
          <button onClick={() => abrirModalTipo5(item, "ver")}>
            <TooltipIcon
              icon={<Info className="text-blue-500" />}
              text="Consultar"
            />
          </button>
        ) : (
          <>
            <button onClick={() => abrirModalTipo5(item, "editar")}>
              <TooltipIcon
                icon={<Pencil className="text-blue-500" />}
                text="Editar"
              />
            </button>

            <button onClick={() => confirmarEliminar(item.idRegistro)}>
              <TooltipIcon
                icon={<Trash2 className="text-red-600 ml-2" />}
                text="Eliminar"
              />
            </button>
          </>
        )}
      </td>
    </>
  );
}
