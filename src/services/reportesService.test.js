import { vi } from "vitest";
import {
  obtenerReporteVentas,
  obtenerMasVendidos,
  obtenerComprasPorCliente,
  periodoPorDefecto,
  fechaIso,
} from "./reportesService";
import { apiCatalogo } from "./api";

vi.mock("./api", async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, apiCatalogo: { get: vi.fn() } };
});

const PERIODO = { desde: "2026-12-01", hasta: "2026-12-15" };

describe("reportesService", () => {
  beforeEach(() => {
    apiCatalogo.get.mockReset();
    apiCatalogo.get.mockResolvedValue({ data: [] });
  });

  it("pide las ventas del período", async () => {
    // Act
    await obtenerReporteVentas(PERIODO);

    // Assert
    expect(apiCatalogo.get).toHaveBeenCalledWith("/reportes/ventas", { params: PERIODO });
  });

  it("pide los más vendidos con límite", async () => {
    // Act
    await obtenerMasVendidos(PERIODO, 5);

    // Assert
    expect(apiCatalogo.get).toHaveBeenCalledWith("/reportes/mas-vendidos", { params: { ...PERIODO, limite: 5 } });
  });

  it("sin período no envía fechas", async () => {
    // Act
    await obtenerComprasPorCliente();

    // Assert
    expect(apiCatalogo.get).toHaveBeenCalledWith("/reportes/clientes", { params: {} });
  });

  it("traduce el 403 del backend", async () => {
    // Arrange
    apiCatalogo.get.mockRejectedValue({ response: { status: 403, data: { mensaje: "No tienes permiso para esta accion." } } });

    // Act + Assert
    await expect(obtenerReporteVentas(PERIODO)).rejects.toThrow("No tienes permiso para esta accion.");
  });

  it("arma el período por defecto de 30 días", () => {
    // Act
    const periodo = periodoPorDefecto(new Date(2026, 11, 15));

    // Assert
    expect(periodo).toEqual({ desde: "2026-11-16", hasta: "2026-12-15" });
    expect(fechaIso(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});
