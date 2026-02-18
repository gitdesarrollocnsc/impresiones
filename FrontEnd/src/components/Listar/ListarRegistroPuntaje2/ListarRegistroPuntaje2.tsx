import Table from "../../../libreria/componentes/Table";
import DropdownSearch from "../../../libreria/componentes/DropdownSearch";
import ErrorModal from "../../Modal/Mensaje/ErrorModal";
import ConfirmacionModal from "../../Modal/Mensaje/ConfirmacionModal";
import { useRegistroPuntajeController } from "./hooks/useRegistroPuntajeController";
import {
  renderTheadByTipo,
  renderRowByTipo,
  renderExtraRowByTipo,
} from "./domain/viewConfig";

const ListarRegistroPuntaje2 = () => {
  const c = useRegistroPuntajeController();

  return (
    <div className="w-full px-2 md:px-4">
      <h2 className="p-2 font-semibold text-lg border-b border-gray-300">
        Registro de Puntaje
      </h2>

      {/* filtros */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-4 mt-2">
        <Filtro
          label="Año"
          value={c.filtros.year}
          options={c.listaYear}
          onChange={(v) => c.setFiltro("year", v)}
        />
        <Filtro
          label="Local"
          value={c.filtros.local}
          options={c.listaLocal}
          onChange={(v) => c.setFiltro("local", v)}
        />
        <Filtro
          label="Categoria"
          value={c.filtros.categoria}
          options={c.listaCategoria}
          onChange={(v) => c.setFiltro("categoria", v)}
        />
        <Filtro
          label="Actividad"
          value={c.filtros.actividad}
          options={c.listaActividad}
          onChange={(v) => c.setFiltro("actividad", v)}
        />
        <Filtro
          label="Grado"
          value={c.filtros.grado}
          options={c.listaGrado}
          onChange={(v) => c.setFiltro("grado", v)}
        />
        <Filtro
          label="Sección"
          value={c.filtros.seccion}
          options={c.listaSeccion}
          onChange={(v) => c.setFiltro("seccion", v)}
        />
      </div>

      <pre className="text-xs bg-yellow-100 p-2">
        {JSON.stringify(
          {
            tipoVista: c.tipoVista,
            rowsLength: c.rows?.length,
            loading: c.loading,
          },
          null,
          2
        )}
      </pre>

      <Table
        thead={<thead>{renderTheadByTipo(c.tipoVista)}</thead>}
        data={c.rows}
        renderRow={(item, index) =>
          renderRowByTipo(c.tipoVista, { item, index, controller: c })
        }
        extraRow={renderExtraRowByTipo(c.tipoVista, c)}
        pagina={c.paginaT}
        pageSize={c.registrosPorPagina}
        onPageChange={c.setPaginaT}
      />

      <ErrorModal
        message={c.errorMessage}
        isOpen={c.modalOpen}
        type={c.errorType}
        onClose={() => c.setModalOpen(false)}
      />

      {/* loading overlay igual que ahora */}
      {c.loading && (
        <div className="fixed inset-0 bg-blue-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-white mb-4"></div>
            <span className="text-white text-lg font-semibold">
              Cargando...
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

function Filtro({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: any;
  options: any[];
  onChange: (v: any) => void;
}) {
  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="text-sm font-medium text-slate-700">{label}:</label>
      <DropdownSearch
        options={options}
        value={value}
        onChange={onChange}
        className="w-full"
        isSearchable={false}
        isClearable={false}
        includeSelectOption={true}
      />
    </div>
  );
}

export default ListarRegistroPuntaje2;
