import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useEffect, useRef, useState } from "react";
import type { menuModel } from "../models/Menu";
import logoIcon from "../assets/img/logo-carmelitas.jpg";
import logoSIcon from "../assets/img/icono.png";
import avatar from "../assets/img/avatar-placeholder.png";
import * as LucideIcons from "lucide-react";
import { getMenu } from "../services/menuService";

function mapRolToGrupo(rol?: string) {
  const r = (rol || "").toUpperCase();
  if (r === "ADMIN") return 2;
  if (r === "AUX") return 1;
  return 1;
}

export default function InicioMaster() {
  const [menuOpen, setMenuOpen] = useState(false); // menú móvil
  const [sidebarOpen, setSidebarOpen] = useState(true); // sidebar desktop
  const [menuItemsL, setMenuItemsL] = useState<any[]>([]);

  const { user, logout, setAllowedRoutes, setMenuLoaded } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const codigoGrupo = mapRolToGrupo(user?.rol);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        let response: any[] = [];

        // Intentar menú del backend (si existe)
        try {
          const dataMenu: any = await getMenu(Number(codigoGrupo));
          response = dataMenu?.data ?? [];
        } catch {
          response = [];
        }

        // Filtrar activos (tolerante)
        const filteredMenu: any[] = (response ?? []).filter((item: any) => {
          const v = item?.swactivo;
          return v === 1 || v === "1" || v === true || v === "true" || v === undefined;
        });

        // Mapeo dinámico de iconos si vienen del backend
        const filteredWithIcons: any[] = filteredMenu.map((item: any) => {
          const iconName = item.icono?.trim();
          let icon: React.ReactNode = undefined;

          if (iconName && (LucideIcons as any)[iconName]) {
            const IconComponent = (LucideIcons as any)[iconName];
            icon = (
              <IconComponent className="w-[6vw] md:w-[2vw] md:h-[2vh] group-hover:text-blue-500 transition-colors duration-200" />
            );
          }

          return { ...item, icon };
        });

        // ✅ Menú fallback (si backend no retorna nada)
        const fallbackMenu: any[] = [
          {
            descripcion: "Inicio",
            url: "inicio/inicio",
            swactivo: 1,
            codigoMenu: 1,
            icon: <LucideIcons.Home className="w-[6vw] md:w-[2vw] md:h-[2vh]" />,
          },
          {
            descripcion: "Pedidos",
            url: "inicio/PedidosInsumos",
            swactivo: 1,
            codigoMenu: 2,
            icon: <LucideIcons.ClipboardList className="w-[6vw] md:w-[2vw] md:h-[2vh]" />,
          },
          {
            descripcion: "Salir",
            url: "salir",
            swactivo: 1,
            codigoMenu: 3,
            icon: <LucideIcons.LogOut className="w-[6vw] md:w-[2vw] md:h-[2vh]" />,
          },
        ];

        const finalMenu = filteredWithIcons.length > 0 ? filteredWithIcons : fallbackMenu;

        setMenuItemsL(finalMenu);

        const rutasPermitidas = finalMenu.map((m: any) => "/" + m.url);
        setAllowedRoutes(rutasPermitidas);

        setMenuLoaded(true);
      } catch (error) {
        console.error("Error al cargar el menú:", error);
        setMenuLoaded(true);
      }
    };

    if (user) fetchMenu();
  }, [user, codigoGrupo, setAllowedRoutes, setMenuLoaded]);

  const handleMenuClick = (data: any) => {
    const url = data?.url || "";

    if (url.includes("salir")) {
      logout();
      navigate("/login");
    } else {
      navigate("/" + url);
    }

    setMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen flex">
      {/* Sidebar lateral: solo desktop */}
      <aside
        className={`hidden md:block fixed md:static top-0 left-0 md:h-auto bg-white shadow-md transition-all duration-300 z-10 border-e-2 border-gray-200 ${
          sidebarOpen ? "w-50" : "w-18"
        }`}
      >
        <div className="flex items-center justify-between p-2 relative">
          {sidebarOpen ? (
            <img src={logoIcon} alt="Colegio carmelitas" className="h-8 w-auto my-2" />
          ) : (
            <img src={logoSIcon} alt="Colegio carmelitas" className="h-10 w-auto m-1" />
          )}

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`p-2 bg-white text-black rounded absolute top-2 h-auto ${
              sidebarOpen ? "right-2" : "right-0 translate-x-1/2"
            }`}
          >
            {sidebarOpen ? "<<" : ">>"}
          </button>
        </div>

        <nav className="flex flex-col justify-center gap-2 h-[90%] overflow-visible -mt-16">
          {menuItemsL.map((item: any, index: number) => {
            const isActive =
              location.pathname === "/" + item.url ||
              location.pathname.includes(item.url);

            return (
              <div key={index} className="relative group w-full">
                <button
                  onClick={() => handleMenuClick(item)}
                  className={`flex items-center py-2 my-1 h-[5vh] md:h-auto rounded-xl transition-all duration-200
                    ${
                      isActive
                        ? "mx-[2%] w-[96%] bg-blue-100 text-blue-600 font-semibold"
                        : "mx-[2%] w-[96%] text-gray-800 hover:bg-gray-200"
                    }`}
                >
                  <div className="flex items-center gap-3 w-full justify-start px-2">
                    <span className={`${isActive ? "text-blue-600" : "text-gray-700 group-hover:text-blue-500"}`}>
                      {item.icon}
                    </span>

                    {sidebarOpen && (
                      <span
                        className={`transition-colors duration-200 whitespace-normal leading-5 ${
                          isActive ? "text-blue-600 font-semibold" : "text-gray-800"
                        }`}
                      >
                        {item.descripcion}
                      </span>
                    )}
                  </div>
                </button>
                
                {!sidebarOpen && (
                  <span className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 text-sm text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity duration-200">
                    {item.descripcion}
                  </span>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Contenedor principal */}
      <div className="flex-1 flex flex-col min-h-screen transition-all duration-300 ml-0">
        {/* Navbar superior */}
        <header className="bg-brand text-white p-2 items-center relative shadow-md flex justify-between md:justify-end">
          {/* Logo móvil */}
          <div className="flex items-center md:hidden">
            <img src={logoSIcon} alt="Colegio carmelitas" className="h-8 w-auto" />
          </div>

          {/* Botón menú móvil */}
          <div className="md:hidden relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="px-3 py-2 flex items-center bg-white text-black rounded-md hover:bg-gray-100 transition"
            >
              {menuOpen ? "Cerrar" : "Menú"}
              <span
                className={`ml-2 w-3 h-3 inline-block border-b-2 border-r-2 border-black transform transition-transform ${
                  menuOpen ? "rotate-[-135deg]" : "rotate-45"
                }`}
              ></span>
            </button>
          </div>

          {/* Datos del usuario */}
          <div
            className="relative flex items-center space-x-2 sm:space-x-3 text-black"
            ref={userMenuRef}
          >
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center space-x-2 focus:outline-none"
            >
              <span className="font-medium text-sm sm:text-base text-black truncate">
                {user ? (user.nombre || user.usuario) : "No logueado"}
              </span>
              <img
                src={avatar}
                alt="Usuario"
                className="w-8 h-8 rounded-full border-2 border-black"
              />
            </button>

            {userMenuOpen && (
              <div className="absolute top-7 right-0 mt-2 w-40 bg-white text-gray-800 shadow-lg rounded-lg z-50">
                <button
                  onClick={() => {
                    logout();
                    navigate("/login");
                    setUserMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm sm:text-base"
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Menú superior desplegable SOLO móvil */}
        {menuOpen && (
          <div className="md:hidden w-full bg-white shadow-lg border-b z-40">
            <nav className="flex flex-col divide-y">
              {menuItemsL.map((item: any, index: number) => (
                <button
                  key={index}
                  onClick={() => handleMenuClick(item)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-800 hover:bg-gray-100"
                >
                  <span className="w-6">{item.icon}</span>
                  <span className="whitespace-nowrap">{item.descripcion}</span>
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Contenido principal */}
        <main className="flex-1 flex items-center justify-center px-4 md:px-6 bg-gray-50">
        <div className="w-full max-w-6xl">
          <Outlet />
        </div>
      </main>


        <footer className="bg-gray-800 text-gray-300 text-center p-4 text-sm sm:text-base">
          © 2025 - Colegio Nuestra Señora del Carmen
        </footer>
      </div>
    </div>
  );
}