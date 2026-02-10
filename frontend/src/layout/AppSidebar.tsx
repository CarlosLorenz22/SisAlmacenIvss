import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";

import {
  BoxCubeIcon,
  ChevronDownIcon,
  GridIcon,
  ListIcon,
  PlugInIcon,
  UserCircleIcon,
} from "../icons";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string }[];
};

type MenuSection = {
  title: string;
  items: NavItem[];
};

// Configuración de menús por rol
const getMenuByRole = (roleId: number | string): MenuSection[] => {
  const roleIdNum = typeof roleId === 'string' ? parseInt(roleId) : roleId;
  
  // Rol 1: Administrador Master
  if (roleIdNum === 1) {
    return [
      {
        title: "MENÚ",
        items: [
          {
            icon: <GridIcon />,
            name: "Inicio",
            path: "/",
          },
          {
            icon: <ListIcon />,
            name: "Gestion del sistema",
            subItems: [
              { name: "Almacenes", path: "/almacenes" },
              { name: "Instituciones", path: "/instituciones" },
              { name: "Usuarios", path: "/usuarios" },
              { name: "Usuarios Institución", path: "/usuarios-institucion" },
            ],
          },
          {
            icon: <BoxCubeIcon />,
            name: "Historial de Movimientos",
            path: "/historial-movimientos",
          },
        ],
      },
    ];
  }

  // Rol 3: Encargado de Almacén General (antes: Distribución)
  if (roleIdNum === 3) {
    return [
      {
        title: "MENÚ",
        items: [
          {
            icon: <GridIcon />,
            name: "Inicio",
            path: "/",
          },
          {
            icon: <ListIcon />,
            name: "Gestion del Sistema",
            subItems: [
              { name: "Detalles Almacen", path: "/detalles-almacen" },
              { name: "Proveedores", path: "/proveedores" },
              { name: "Choferes", path: "/choferes" },
              { name: "Vehículos", path: "/vehiculos" },
              { name: "Usuarios Instituciones", path: "/usuarios-institucion" },
            ],
          },
          {
            icon: <BoxCubeIcon />,
            name: "Gestion de Insumos",
            path: "/gestion-insumos",
          },
          {
            icon: <UserCircleIcon />,
            name: "Gestion de Inventario",
            path: "/inventario",
          },
          {
            icon: <PlugInIcon />,
            name: "Retiros",
            path: "/registro-salidas",
          },
          {
            icon: <GridIcon />,
            name: "Historial de Movimientos",
            path: "/historial-movimientos",
          },
        ],
      },
    ];
  }

  // Rol 4: Centro Receptor (Usuario de Institución)
  if (roleIdNum === 4) {
    return [
      {
        title: "MENÚ",
        items: [
          {
            icon: <GridIcon />,
            name: "Inicio",
            path: "/",
          },
          {
            icon: <ListIcon />,
            name: "Detalles Almacén",
            path: "/detalles-almacen",
          },
          {
            icon: <BoxCubeIcon />,
            name: "Insumos",
            path: "/gestion-insumos",
          },
          {
            icon: <UserCircleIcon />,
            name: "Inventario",
            path: "/inventario",
          },
          {
            icon: <PlugInIcon />,
            name: "Transferencias Pendientes",
            path: "/transferencias-pendientes",
          },
          {
            icon: <ListIcon />,
            name: "Farmacia",
            subItems: [
              { name: "Gestión de Farmacias", path: "/farmacias" },
              { name: "Almacenes Farmacia", path: "/almacenes-farmacia" },
              { name: "Usuarios Farmacia", path: "/usuarios-farmacia" },
              { name: "Registro de Salidas", path: "/salidas-farmacia" },
            ],
          },
          {
            icon: <GridIcon />,
            name: "Historial de Movimientos",
            path: "/historial-movimientos",
          },
        ],
      },
    ];
  }

  // Rol 5: Encargado de Farmacia
  if (roleIdNum === 5) {
    return [
      {
        title: "MENÚ",
        items: [
          {
            icon: <GridIcon />,
            name: "Inicio",
            path: "/",
          },
          {
            icon: <ListIcon />,
            name: "Detalles del Almacén",
            path: "/detalles-almacen",
          },
          {
            icon: <BoxCubeIcon />,
            name: "Insumos",
            path: "/gestion-insumos",
          },
          {
            icon: <BoxCubeIcon />,
            name: "Inventario Farmacia",
            path: "/inventario-farmacia",
          },
          {
            icon: <PlugInIcon />,
            name: "Recepción de Insumos",
            path: "/recepcion-insumos",
          },
          {
            icon: <UserCircleIcon />,
            name: "Historial de Movimientos",
            path: "/historial-movimientos",
          },
        ],
      },
    ];
  }

  return [];
};

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();
  const { user } = useAuth();

  const menuSections = user ? getMenuByRole(user.rol.id) : [];
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    menuSections.forEach((section, sectionIndex) => {
      section.items.forEach((nav, itemIndex) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu(`${sectionIndex}-${itemIndex}`);
            }
          });
        }
      });
    });
  }, [location.pathname, menuSections]);

  const handleSubmenuToggle = (sectionIndex: number, itemIndex: number) => {
    const key = `${sectionIndex}-${itemIndex}`;
    setOpenSubmenu(openSubmenu === key ? null : key);
  };

  const renderMenuItems = (items: NavItem[], sectionIndex: number) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, itemIndex) => {
        const submenuKey = `${sectionIndex}-${itemIndex}`;
        const isSubmenuOpen = openSubmenu === submenuKey;

        return (
          <li key={nav.name}>
            {nav.subItems ? (
              <>
                <button
                  onClick={() => handleSubmenuToggle(sectionIndex, itemIndex)}
                  className={`menu-item group ${
                    isSubmenuOpen ? "menu-item-active" : "menu-item-inactive"
                  } cursor-pointer ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "lg:justify-start"
                  }`}
                >
                  <span
                    className={`menu-item-icon-size ${
                      isSubmenuOpen
                        ? "menu-item-icon-active"
                        : "menu-item-icon-inactive"
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <>
                      <span className="menu-item-text">{nav.name}</span>
                      <ChevronDownIcon
                        className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                          isSubmenuOpen ? "rotate-180 text-brand-500" : ""
                        }`}
                      />
                    </>
                  )}
                </button>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isSubmenuOpen ? "max-h-96" : "max-h-0"
                    }`}
                  >
                    <ul className="mt-2 space-y-1 ml-9">
                      {nav.subItems.map((subItem) => (
                        <li key={subItem.name}>
                          <Link
                            to={subItem.path}
                            className={`menu-dropdown-item ${
                              isActive(subItem.path)
                                ? "menu-dropdown-item-active"
                                : "menu-dropdown-item-inactive"
                            }`}
                          >
                            {subItem.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              nav.path && (
                <Link
                  to={nav.path}
                  className={`menu-item group ${
                    isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                  }`}
                >
                  <span
                    className={`menu-item-icon-size ${
                      isActive(nav.path)
                        ? "menu-item-icon-active"
                        : "menu-item-icon-inactive"
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="menu-item-text">{nav.name}</span>
                  )}
                </Link>
              )
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >

      <div className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
        <Link to="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="flex items-center gap-3">
              <img
                src="/logo_color.png"
                alt="SisAlmacenIVSS"
                width={55}
                height={52}
              />
              <span className="text-xl font-semibold text-gray-900 dark:text-white">
                SisAlmacenIVSS
              </span>
            </div>
          ) : (
            <img src="/logo_color.png" alt="SisAlmacenIVSS" width={32} height={32} />
          )}
        </Link>
      </div>
      <div
        className={`flex flex-col overflow-y-auto duration-300 ease-linear pr-1 ${
          isExpanded || isHovered || isMobileOpen
            ? "sidebar-scrollbar"
            : "no-scrollbar pr-0"
        }`}
      >
        <nav className="mb-6">
          <div className="flex flex-col gap-8">
            {menuSections.map((section, sectionIndex) => (
              <div key={section.title}>
                <h2 className={`mb-4 text-xs uppercase leading-5 text-gray-400 ${!isExpanded && !isHovered ? "lg:text-center" : "text-left"}`}>
                  {isExpanded || isHovered || isMobileOpen ? section.title : "•••"}
                </h2>
                {renderMenuItems(section.items, sectionIndex)}
              </div>
            ))}
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
