import React from "react";

interface TableProps {
  thead: React.ReactNode;
  data?: any[] | null;
  renderRow?: (item: any, index: number) => React.ReactNode;
  className?: string;
  enableGrouping?: boolean;
  groupBy?: string;
  renderGroupBody?: (items: any[], groupKey: string) => React.ReactNode;
  pagina?: number;
  totalPaginas?: number;
  pageSize?: number;
  totalRegistros?: number;
  onPageChange?: (newPage: number) => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange?: (col: string) => void;
  extraRow?: React.ReactNode;
}

const Table: React.FC<TableProps> = ({
  thead,
  data = [],
  renderRow,
  className = "",
  enableGrouping = false,
  groupBy,
  renderGroupBody,
  pagina = 1,
  totalPaginas,
  pageSize = 10,
  totalRegistros,
  onPageChange,
  sortBy,
  sortOrder = "asc",
  extraRow,
}) => {
  // -------------------------------------------------------------
  // NORMALIZAMOS EL THEAD PARA QUE SIEMPRE SEA UN ARRAY DE <th>
  // -------------------------------------------------------------
  const normalizedThead = React.Children.toArray(
    (thead as any)?.props?.children?.props?.children ?? []
  ).map((th: any, i: number) =>
    React.cloneElement(th, {
      key: i,
      className: `${th.props?.className ?? ""} border-2 border-gray-200`,
    })
  );

  // Cálculo de páginas
  const totalPages =
    totalPaginas ?? (totalRegistros ? Math.ceil(totalRegistros / pageSize) : 1);

  const isExtraRowEmpty =
    !extraRow ||
    (extraRow.type === React.Fragment &&
      (!extraRow.props || !extraRow.props.children));

  const noData = (!data || data.length === 0) && isExtraRowEmpty;

  // Ordenamiento
  const safeData = Array.isArray(data) ? data : [];

  let sortedData = [...safeData];
  if (sortBy) {
    sortedData.sort((a, b) => {
      const A = a[sortBy];
      const B = b[sortBy];

      if (A == null) return 1;
      if (B == null) return -1;

      if (typeof A === "string") {
        return sortOrder === "asc" ? A.localeCompare(B) : B.localeCompare(A);
      }

      if (typeof A === "number" || A instanceof Date) {
        return sortOrder === "asc" ? (A > B ? 1 : -1) : A < B ? 1 : -1;
      }

      return 0;
    });
  }

  // Agrupamiento
  let grouped: Record<string, any[]> = {};

  if (enableGrouping && groupBy) {
    grouped = sortedData.reduce((acc, item) => {
      const key = item[groupBy] ?? "Sin grupo";
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {} as Record<string, any[]>);
  }

  const paginatedData = enableGrouping
    ? grouped
    : sortedData.slice((pagina - 1) * pageSize, pagina * pageSize);

  // Detección de móvil
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Paginador
  const MAX_VISIBLE_DESKTOP = 12;
  const fitsAll = totalPages <= MAX_VISIBLE_DESKTOP;

  // Render
  return (
    <div
      className={`border border-gray-200 rounded-lg shadow-sm bg-white max-w-screen ${className}`}
    >
      <div className="relative">
        <div
          className="
              overflow-y-auto 
              max-h-[calc(100vh-240px)] 
              scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 
              md:overflow-y-clip md:max-h-none
            "
        >
          {!enableGrouping ? (
            <>
              {/* DESKTOP */}
              <table className="hidden md:table min-w-full text-sm text-gray-800">
                <thead className="bg-gray-100 border-2 border-gray-200 font-semibold text-gray-700 sticky top-0 z-20">
                  <tr>{normalizedThead}</tr>
                </thead>

                <tbody className="divide-y divide-gray-200 border-2 border-gray-200">
                  {noData ? (
                    <tr>
                      <td
                        colSpan={normalizedThead.length}
                        className="text-center py-4 text-gray-500"
                      >
                        No hay datos para mostrar.
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((item, i) => {
                      const row = renderRow(item, i);
                      const cells = React.Children.toArray(
                        row?.props?.children ?? []
                      );

                      const normalizedCells = cells.map(
                        (cell: any, idx: number) =>
                          React.cloneElement(cell, {
                            key: idx,
                            className: `${
                              cell.props?.className ?? ""
                            } border-2 border-gray-200`,
                          })
                      );

                      return (
                        <tr
                          key={i}
                          className={`transition hover:bg-gray-300 ${
                            i % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }`}
                        >
                          {normalizedCells}
                        </tr>
                      );
                    })
                  )}

                  {!isExtraRowEmpty ? (
                    <tr>
                      {React.Children.toArray(extraRow.props.children).map(
                        (cell: any, idx: number) =>
                          React.cloneElement(cell, {
                            key: idx,
                            className: `${
                              cell.props?.className ?? ""
                            } border-2 border-gray-200`,
                          })
                      )}
                    </tr>
                  ) : null}
                </tbody>
              </table>

              {/* MOBILE */}
              <div
                className={`md:hidden space-y-3 max-w-screen ${
                  noData ? "" : "p-2"
                }`}
              >
                {noData ? (
                  <div className="border-2 border-gray-200 p-4 text-sm text-center text-gray-500 max-w-[90vw] mx-auto">
                    No hay datos para mostrar.
                  </div>
                ) : (
                  <>
                    {paginatedData.map((item, i) => (
                      <MobileCard
                        key={i}
                        item={item}
                        renderRow={renderRow}
                        index={i}
                        normalizedThead={normalizedThead}
                      />
                    ))}

                    {!isExtraRowEmpty && (
                      <MobileExtraRow
                        extraRow={extraRow}
                        normalizedThead={normalizedThead}
                      />
                    )}
                  </>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* PAGINADOR */}
      {onPageChange && totalPages > 0 && (
        <Paginator
          pagina={pagina}
          totalPages={totalPages}
          isMobile={isMobile}
          onPageChange={onPageChange}
          fitsAll={fitsAll}
        />
      )}
    </div>
  );
};

/* -----------------------------------------------------
   MOBILE CARD – totalmente corregido
----------------------------------------------------- */
const MobileCard = ({ item, renderRow, index, normalizedThead }) => {
  const rowCells = React.Children.toArray(
    renderRow(item, index)?.props?.children ?? []
  );

  return (
    <div className="bg-white border rounded-lg shadow-sm p-4 space-y-3 text-sm">
      {normalizedThead.map((th: any, idx: number) => {
        const header = th.props?.children ?? "";
        const value = rowCells[idx]?.props?.children ?? "";

        return (
          <div
            key={idx}
            className="grid grid-cols-[100px_1fr] gap-3 py-1 border-b last:border-0"
          >
            <span className="font-semibold text-gray-600 text-xs whitespace-nowrap">
              {header}
            </span>
            <span className="text-gray-900 border-l pl-3 break-words">
              {value}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* -----------------------------------------------------
   MOBILE EXTRA ROW – corregido y alineado
----------------------------------------------------- */
const MobileExtraRow = ({ extraRow, normalizedThead }) => {
  const extraCells = React.Children.toArray(extraRow?.props?.children ?? []);

  return (
    <div className="bg-gray-50 border rounded-lg shadow-sm p-4 space-y-3 text-sm">
      {normalizedThead.map((th: any, idx: number) => {
        const header = th.props?.children ?? "";
        const value = extraCells[idx]?.props?.children ?? "";

        return (
          <div
            key={idx}
            className="grid grid-cols-[100px_1fr] gap-3 py-1 border-b last:border-0"
          >
            <span className="font-semibold text-gray-600 text-xs whitespace-nowrap">
              {header}
            </span>
            <span className="text-gray-900 border-l pl-3 break-words">
              {value}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* PAGINADOR (sin tocar) */
const PageButton = ({ number, current, onPageChange }) => (
  <button
    onClick={() => onPageChange(number)}
    className={`px-3 py-1 rounded text-sm border page-button ${
      current === number
        ? "bg-blue-600 text-white border-blue-600"
        : "border-gray-300 text-gray-600 hover:bg-gray-100"
    }`}
  >
    {number}
  </button>
);

const Paginator = ({ pagina, totalPages, isMobile, onPageChange, fitsAll }) => (
  <div
    className="
      flex justify-center items-center gap-2 py-3 border-b-2 border-l-2 border-r-2 border-gray-200 
      max-w-[90vw] mx-auto
    "
  >
    <button
      disabled={pagina === 1}
      onClick={() => onPageChange(pagina - 1)}
      className={`px-3 py-1 rounded text-sm border ${
        pagina === 1
          ? "text-gray-400 border-gray-200 cursor-not-allowed"
          : "text-blue-600 border-gray-300 hover:bg-blue-50"
      }`}
    >
      {isMobile ? "Ant." : "< Anterior"}
    </button>

    {/* Páginas */}
    {(() => {
      if (isMobile) {
        return (
          <>
            {/* Primera página (mostrar solo si no es la actual y si totalPages > 1) */}
            {pagina !== 1 && totalPages > 1 && (
              <PageButton
                number={1}
                current={pagina}
                onPageChange={onPageChange}
              />
            )}

            {/* Punto suspensivo si estamos lejos del inicio */}
            {pagina > 2 && totalPages > 3 && (
              <span className="px-1 text-gray-500">..</span>
            )}

            {/* Siempre mostrar la página actual */}
            <PageButton
              number={pagina}
              current={pagina}
              onPageChange={onPageChange}
            />

            {/* Punto suspensivo si estamos lejos del final */}
            {pagina < totalPages - 1 && totalPages > 3 && (
              <span className="px-1 text-gray-500">..</span>
            )}

            {/* Última página (mostrar solo si no es la actual y si totalPages > 1) */}
            {pagina !== totalPages && totalPages > 1 && (
              <PageButton
                number={totalPages}
                current={pagina}
                onPageChange={onPageChange}
              />
            )}
          </>
        );
      }

      if (fitsAll) {
        return Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <PageButton
            key={n}
            number={n}
            current={pagina}
            onPageChange={onPageChange}
          />
        ));
      }

      const start = Math.max(2, pagina - 4);
      const end = Math.min(totalPages - 1, pagina + 4);

      return (
        <>
          <PageButton number={1} current={pagina} onPageChange={onPageChange} />
          {start > 2 && <span className="px-1 text-gray-500">…</span>}

          {Array.from({ length: end - start + 1 }, (_, i) => start + i).map(
            (n) => (
              <PageButton
                key={n}
                number={n}
                current={pagina}
                onPageChange={onPageChange}
              />
            )
          )}

          {end < totalPages - 1 && (
            <span className="px-1 text-gray-500">…</span>
          )}

          <PageButton
            number={totalPages}
            current={pagina}
            onPageChange={onPageChange}
          />
        </>
      );
    })()}

    <button
      disabled={pagina === totalPages}
      onClick={() => onPageChange(pagina + 1)}
      className={`px-3 py-1 rounded text-sm border ${
        pagina === totalPages
          ? "text-gray-400 border-gray-200 cursor-not-allowed"
          : "text-blue-600 border-gray-300 hover:bg-blue-50"
      }`}
    >
      {isMobile ? "Sig." : "Siguiente >"}
    </button>
  </div>
);

export default Table;
