import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import AdminReportes from "./AdminReportes";
import { renderizarPagina } from "../test/renderizarConProveedores";
import { iniciarSesionDePrueba } from "../test/sesionDePrueba";
import { reiniciarBase } from "../data/baseDatos";
import { obtenerReporteVentas, obtenerMasVendidos, obtenerComprasPorCliente } from "../services/reportesService";

vi.mock("../services/reportesService", async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    obtenerReporteVentas: vi.fn(),
    obtenerMasVendidos: vi.fn(),
    obtenerComprasPorCliente: vi.fn(),
  };
});

const VENDEDOR = { id: 2, nombre: "Vendedor", correo: "vendedor@maestros.cl", rol: "vendedor" };
const VENTAS = {
  desde: "2026-12-01", hasta: "2026-12-15", cantidadPedidos: 3, pedidosVigentes: 2,
  totalVendido: 50000, ticketPromedio: 25000, totalCuentaCorriente: 40000,
  porEstado: [{ estado: "Pendiente", cantidad: 1, total: 40000 }, { estado: "Anulado", cantidad: 1, total: 50000 }],
};

describe("AdminReportes", () => {
  beforeEach(() => {
    localStorage.clear();
    reiniciarBase();
    iniciarSesionDePrueba(VENDEDOR);
    obtenerReporteVentas.mockReset().mockResolvedValue(VENTAS);
    obtenerMasVendidos.mockReset().mockResolvedValue([{ codigo: "MC001", nombre: "Cemento", unidades: 5, total: 25000 }]);
    obtenerComprasPorCliente.mockReset().mockResolvedValue([
      { idUsuario: 3, nombre: "Carlos Maturana", correo: "contratista@maestros.cl", cantidadPedidos: 2, totalComprado: 45000 },
    ]);
  });

  it("muestra ventas, más vendidos, clientes y stock crítico", async () => {
    // Arrange + Act
    renderizarPagina(<AdminReportes />, { ruta: "/admin/reportes" });

    // Assert
    expect(await screen.findByText("Total vendido")).toBeInTheDocument();
    expect(screen.getByText("1 anulados")).toBeInTheDocument();
    expect(screen.getByText("MC001 · Cemento")).toBeInTheDocument();
    expect(screen.getByText("Carlos Maturana")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Stock crítico/ })).toBeInTheDocument();
    expect(document.title).toBe("Reportes | Ferretería Los Maestros");
  });

  it("vuelve a consultar con el período elegido", async () => {
    // Arrange
    renderizarPagina(<AdminReportes />, { ruta: "/admin/reportes" });
    await screen.findByText("Total vendido");
    const desde = screen.getByLabelText("Desde");
    const hasta = screen.getByLabelText("Hasta");

    // Act
    await userEvent.clear(desde);
    await userEvent.type(desde, "2026-12-01");
    await userEvent.clear(hasta);
    await userEvent.type(hasta, "2026-12-10");
    await userEvent.click(screen.getByRole("button", { name: "Ver reporte" }));

    // Assert
    expect(obtenerReporteVentas).toHaveBeenLastCalledWith({ desde: "2026-12-01", hasta: "2026-12-10" });
  });

  it("no consulta si desde es posterior a hasta", async () => {
    // Arrange
    renderizarPagina(<AdminReportes />, { ruta: "/admin/reportes" });
    await screen.findByText("Total vendido");
    const llamadas = obtenerReporteVentas.mock.calls.length;

    // Act
    await userEvent.clear(screen.getByLabelText("Desde"));
    await userEvent.type(screen.getByLabelText("Desde"), "2026-12-20");
    await userEvent.clear(screen.getByLabelText("Hasta"));
    await userEvent.type(screen.getByLabelText("Hasta"), "2026-12-10");
    await userEvent.click(screen.getByRole("button", { name: "Ver reporte" }));

    // Assert
    expect(screen.getByText("La fecha desde no puede ser posterior a la fecha hasta.")).toBeInTheDocument();
    expect(obtenerReporteVentas.mock.calls.length).toBe(llamadas);
  });

  it("pide ambas fechas", async () => {
    // Arrange
    renderizarPagina(<AdminReportes />, { ruta: "/admin/reportes" });
    await screen.findByText("Total vendido");

    // Act
    await userEvent.clear(screen.getByLabelText("Desde"));
    await userEvent.click(screen.getByRole("button", { name: "Ver reporte" }));

    // Assert
    expect(screen.getByText("Indica ambas fechas.")).toBeInTheDocument();
  });

  it("abre el historial de un cliente", async () => {
    // Arrange
    renderizarPagina(<AdminReportes />, {
      ruta: "/admin/reportes",
      extras: [{ path: "/admin/clientes/:id", element: <p>Historial abierto</p> }],
    });

    // Act
    await userEvent.click(await screen.findByRole("button", { name: "Historial de Carlos Maturana" }));

    // Assert
    expect(screen.getByText("Historial abierto")).toBeInTheDocument();
  });

  it("muestra el error si el backend falla y los mensajes de tablas vacías", async () => {
    // Arrange
    obtenerReporteVentas.mockRejectedValueOnce(new Error("No tienes permiso para esta accion."));

    // Act
    renderizarPagina(<AdminReportes />, { ruta: "/admin/reportes" });

    // Assert
    expect(await screen.findByText("No tienes permiso para esta accion.")).toBeInTheDocument();
  });

  it("indica cuando no hay ventas ni compras en el período", async () => {
    // Arrange
    obtenerMasVendidos.mockResolvedValue([]);
    obtenerComprasPorCliente.mockResolvedValue([]);

    // Act
    renderizarPagina(<AdminReportes />, { ruta: "/admin/reportes" });

    // Assert
    expect(await screen.findByText("No hay ventas en este período.")).toBeInTheDocument();
    expect(screen.getByText("No hay compras en este período.")).toBeInTheDocument();
  });
});
