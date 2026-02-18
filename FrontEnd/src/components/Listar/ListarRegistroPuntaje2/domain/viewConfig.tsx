import * as Tipo1 from "../views/Tipo1";
import * as Tipo2 from "../views/Tipo2";
import * as Tipo3 from "../views/Tipo3";
import * as Tipo4 from "../views/Tipo4";
import * as Tipo5 from "../views/Tipo5";

const views: Record<number, any> = {
  1: Tipo1,
  2: Tipo2,
  3: Tipo3,
  4: Tipo4,
  5: Tipo5,
};

export function renderTheadByTipo(tipoVista: number) {
  const V = views[tipoVista];
  return V ? <V.Thead /> : <DefaultThead />;
}

export function renderRowByTipo(tipoVista: number, props: any) {
  const V = views[tipoVista];
  return V ? <V.Row {...props} /> : null;
}

export function renderExtraRowByTipo(tipoVista: number, controller: any) {
  const V = views[tipoVista];
  return V?.ExtraRow ? <V.ExtraRow controller={controller} /> : null;
}

function DefaultThead() {
  return (
    <tr>
      <th className="px-4 py-2 text-center font-extrabold">
        Seleccionar todos los campos porfavor
      </th>
    </tr>
  );
}
