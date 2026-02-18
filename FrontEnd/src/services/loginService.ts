export interface LoginResult {
  success: boolean;
  message: string;
  data?: any;
}

type ApiLoginResponse = {
  ok: boolean;
  message?: string | null;
  user?: any;
};

const API = import.meta.env.VITE_API_URL;

export const loginService = async (
  usuario: string,
  clave: string
): Promise<LoginResult> => {
  try {
    const res = await fetch(`${API}/api/Auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuario, clave }),
    });

    const json = (await res.json()) as ApiLoginResponse;

    if (!res.ok || !json?.ok) {
      return {
        success: false,
        message: json?.message ?? "Usuario o clave incorrectos",
      };
    }

    return {
      success: true,
      message: json?.message ?? "",
      data: json?.user,
    };
  } catch (e: any) {
    return { success: false, message: e?.message ?? "Error de red" };
  }
};
