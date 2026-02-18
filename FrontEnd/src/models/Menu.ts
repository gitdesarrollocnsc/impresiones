import type { JSX } from "react";

export interface menuModel {
  key: number;
  descripcion: string;
  url: string;
  codigoMenu: number;
  codigoPadre: number;
  swactivo: number;
  nivel: number;
  codigoNodoPadre: number;
  url2: string;
  icon: JSX.Element;
}

export interface menuEnvio {
  CodigoGrupo: number;
}
