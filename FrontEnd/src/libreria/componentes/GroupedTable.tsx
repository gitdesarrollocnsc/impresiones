import React from "react";

interface GroupedTableProps {
  thead: React.ReactNode;
  tbody?: any[] | React.ReactNode | null; // 👈 ahora puede ser array de objetos para ordenar
  groups?: [string, any[]][]; // [["fecha", items], ...]
  renderGroupBody?: (items: any[]) => React.ReactNode;
  className?: string;
  enableGrouping?: boolean;

  // 🔹 Paginador
  pagina?: number;
  totalPaginas?: number;
  pageSize?: number;
  totalRegistros?: number;
  onPageChange?: (newPage: number) => void;

  // 🔹 Ordenamiento
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange?: (col: string) => void;
}

const GroupedTable: React.FC<GroupedTableProps> = ({
  thead,
  tbody,
  groups = [],
  renderGroupBody,
  className = "",
  enableGrouping = false,
  pagina = 1,
  totalPaginas,
  pageSize = 10,
  totalRegistros,
  onPageChange,

  // ordenamiento
  sortBy,
  sortOrder = "asc",
}) => {
  // 🔹 calcular total de páginas automáticamente si llega totalRegistros
  const totalPages =
    totalPaginas ?? (totalRegistros ? Math.ceil(totalRegistros / pageSize) : 1);

  if (enableGrouping && groups.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        No hay datos para mostrar.
      </div>
    );
  }

  if (
    !enableGrouping &&
    (!tbody || (Array.isArray(tbody) && (tbody as any[]).length === 0))
  ) {
    return (
      <div className="p-4 text-center text-gray-500">
        No hay datos para mostrar.
      </div>
    );
  }

  // 🔹 preparar datos en modo tabla normal
  let renderedRows: React.ReactNode = tbody;

  if (
    !enableGrouping &&
    Array.isArray(tbody) &&
    tbody.length > 0 &&
    typeof tbody[0] === "object"
  ) {
    let data = [...tbody];

    // aplicar ordenamiento
    if (sortBy) {
      data.sort((a, b) => {
        const valA = a[sortBy];
        const valB = b[sortBy];

        if (valA == null) return 1;
        if (valB == null) return -1;

        if (typeof valA === "string") {
          return sortOrder === "asc"
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        }

        if (typeof valA === "number" || valA instanceof Date) {
          return sortOrder === "asc"
            ? valA > valB
              ? 1
              : -1
            : valA < valB
            ? 1
            : -1;
        }

        return 0;
      });
    }

    // aplicar paginación
    const paginatedData = data.slice(
      (pagina - 1) * pageSize,
      pagina * pageSize
    );

    // cada item debe convertirse en <tr> afuera
    renderedRows = paginatedData.map((item: any) => item.__rowNode ?? null);
  }

  return (
    <div
      className={`border border-gray-300 rounded-lg shadow-sm overflow-hidden ${className}`}
    >
      <div className="overflow-x-auto">
        {enableGrouping ? (
          groups.map(([groupKey, items]) => (
            <div key={groupKey} className="mb-1">
              <div className="bg-amber-700 text-white font-semibold px-4 py-2 rounded-t">
                {groupKey}
              </div>

              <table className="min-w-full table-fixed border-collapse divide-y divide-gray-200 text-sm">
                <thead className="bg-amber-900 text-white">{thead}</thead>
                <tbody className="divide-y divide-gray-200">
                  {renderGroupBody ? renderGroupBody(items) : null}
                </tbody>
              </table>
            </div>
          ))
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-amber-900 text-white">{thead}</thead>
            <tbody className="divide-y divide-gray-200">{renderedRows}</tbody>
          </table>
        )}
      </div>

      {/* 🔹 Paginador */}
      {totalPages > 1 && onPageChange && (
        <div className="grid grid-cols-5 justify-center items-center gap-2 mt-4 md:flex md:flex-wrap md:grid-cols-none p-2">
          <button
            disabled={pagina === 1}
            onClick={() => onPageChange(pagina - 1)}
            className={`px-3 py-1 rounded whitespace-nowrap col-span-2 ${
              pagina === 1
                ? "text-gray-400 cursor-not-allowed"
                : "hover:bg-blue-500 hover:text-white"
            }`}
          >
            {"<"} Anterior
          </button>

          <div className="md:hidden justify-center flex flex-row">
            <button className="px-3 py-1 border rounded bg-blue-500 text-white">
              {pagina}
            </button>
          </div>

          <div className="hidden md:flex md:flex-wrap md:gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                onClick={() => onPageChange(num)}
                className={`px-3 py-1 border rounded ${
                  pagina === num
                    ? "bg-blue-500 text-white"
                    : "hover:bg-gray-200 text-gray-700"
                }`}
              >
                {num}
              </button>
            ))}
          </div>

          <button
            disabled={pagina === totalPages}
            onClick={() => onPageChange(pagina + 1)}
            className={`px-3 py-1 rounded whitespace-nowrap col-span-2 ${
              pagina === totalPages
                ? "text-gray-400 cursor-not-allowed"
                : "hover:bg-blue-500 hover:text-white"
            }`}
          >
            Siguiente {">"}
          </button>
        </div>
      )}
    </div>
  );
};

export default GroupedTable;

/**
 <GroupedTable
  enableGrouping={true}
  groups={reunionesAgrupadas}
  thead={
    <tr>
      <th className="px-4 py-2 text-left font-medium">Alumno</th>
      <th className="px-4 py-2 text-left font-medium">Estado</th>
      <th className="px-4 py-2 text-left font-medium">Día</th>
      <th className="px-4 py-2 text-left font-medium">Hora</th>
      <th className="px-4 py-2 text-left font-medium">Profesor</th>
    </tr>
  }
  renderGroupBody={(items) =>
    items.map((reunion) => {
      const fechaReunion = new Date(reunion.fechaCita);
      const ahora = new Date();
      const esPasada = fechaReunion < ahora;

      const estadoColor =
        reunion.codigoEstadoCita === 1
          ? "bg-yellow-500"
          : reunion.codigoEstadoCita === 3
          ? "bg-green-500"
          : reunion.codigoEstadoCita === 5 || reunion.codigoEstadoCita === 6
          ? "bg-red-500"
          : "bg-gray-400";

      return (
        <tr
          key={reunion.idCita}
          className={
            esPasada ? "bg-gray-50 text-gray-500" : "hover:bg-gray-50"
          }
        >
          <td className="px-4 py-2 font-medium">
            {reunion.nombreCompletoAlumno}
          </td>
          <td className="px-4 py-2">
            <span
              className={`inline-block w-3 h-3 rounded-full ${estadoColor}`}
              title="Estado"
            ></span>
          </td>
          <td className="px-4 py-2">
            {fechaReunion.toLocaleDateString("es-PE", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })}
          </td>
          <td className="px-4 py-2">
            {fechaReunion.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </td>
          <td className="px-4 py-2">{reunion.solicitante}</td>
        </tr>
      );
    })
  }
/>
 */

/*



*/
