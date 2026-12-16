import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminHistorialCliente from "./AdminHistorialCliente";
import { renderizarPagina } from "../test/renderizarConProveedores";
import { iniciarSesionDePrueba } from "../test/sesionDePrueba";
import { reiniciarBase } from "../data/baseDatos";
import { crearPedido } from "../services/pedidosService";

const CLIENTE = { id: 3, nombre: "Camila", apellidos: "Soto", correo: "cliente@maestros.cl", rol: "cliente" };
const VENDEDOR = { id: 2, nombre: "Vendedor", correo: "vendedor@maestros.cl", rol: "vendedor" };

function renderizar(id) {
  return renderizarPagina(<AdminHistorialCliente />, {
    ruta: `/admin/clientes/${id}`,
    patron: "/admin/clientes/:id",
    extras: [
      { path: "/pedido/:numero", element: <p>Detalle del pedido</p> },
      { path: "/admin/reportes", element: <p>Reportes</p> },
    ],
  });
}

describe("AdminHistorialCliente", () => {
  beforeEach(async () => {
    localStorage.clear();
    reiniciarBase();
    iniciarSesionDePrueba(CLIENTE);
    await crearPedido({ items: [{ codigo: "MC001", cantidad: 1 }], entrega: { tipo: "retiro" } });
    iniciarSesionDePrueba(VENDEDOR);
  });

  it("lista los pedidos del cliente y permite abrir uno", async () => {
    // Arrange
    renderizar(3);

    // Act
    await userEvent.click(await screen.findByRole("button", { name: "Ver" }));

    // Assert
    expect(screen.getByText("Detalle del pedido")).toBeInTheDocument();
  });

  it("muestra el total y vuelve a reportes", async () => {
    // Arrange
    renderizar(3);
    expect(await screen.findByText(/1 pedido/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Historial de Usuario 3" })).toBeInTheDocument();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Volver a reportes" }));

    // Assert
    expect(screen.getByText("Reportes")).toBeInTheDocument();
  });

  it("un cliente sin pedidos muestra la lista vacía", async () => {
    // Arrange + Act
    renderizar(99);

    // Assert
    expect(await screen.findByText("Aún no hay pedidos.")).toBeInTheDocument();
  });

  it("muestra el 403 si quien consulta no es personal", async () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar(2);

    // Assert
    expect(await screen.findByText("Solo puedes ver tus propios pedidos.")).toBeInTheDocument();
  });

  it("si se llegó desde Usuarios, muestra el nombre y vuelve a Usuarios", async () => {
    // Arrange
    renderizarPagina(<AdminHistorialCliente />, {
      ruta: { pathname: "/admin/clientes/3", state: { nombre: "Camila Soto", volver: "/admin/usuarios" } },
      patron: "/admin/clientes/:id",
      extras: [{ path: "/admin/usuarios", element: <p>Pantalla de usuarios</p> }],
    });
    expect(await screen.findByRole("heading", { name: "Historial de Camila Soto" })).toBeInTheDocument();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Volver a usuarios" }));

    // Assert
    expect(screen.getByText("Pantalla de usuarios")).toBeInTheDocument();
  });
});
