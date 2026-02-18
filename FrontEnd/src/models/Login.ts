import type { AxiosError } from "axios";

export interface loginModel {
  codigoUsuario: number;
  nombreUsuario: string;
  codigoGrupo: string;
  codigoCentroCosto: string;
  codigoFamilia: string;
  codigoYear: number;
  idUsuario: number;
  referenciaClave: string;
  clave: string;
  error?: AxiosError;
}

export interface loginEnvio {
  IdUsuario: string;
  Contrasena: string;
}
