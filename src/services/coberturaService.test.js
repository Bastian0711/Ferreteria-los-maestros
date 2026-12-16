import { vi } from "vitest";
import { revisarCoberturaApi } from "./coberturaService";
import { apiCatalogo } from "./api";

vi.mock("./api", async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, apiCatalogo: { get: vi.fn() } };
});

describe("coberturaService", () => {
  beforeEach(() => {
    apiCatalogo.get.mockReset();
  });

  it("envía las coordenadas a GET /cobertura y adapta la respuesta", async () => {
    // Arrange
    apiCatalogo.get.mockResolvedValue({ data: { dentro: true, distanciaKm: 1.2, radioKm: 10 } });

    // Act
    const r = await revisarCoberturaApi({ lat: -29.91, lng: -71.24 });

    // Assert
    expect(apiCatalogo.get).toHaveBeenCalledWith("/cobertura", { params: { lat: -29.91, lng: -71.24 } });
    expect(r).toEqual({ dentro: true, distanciaKm: 1.2, radioKm: 10 });
  });

  it("traduce el 400 del backend", async () => {
    // Arrange
    apiCatalogo.get.mockRejectedValue({ response: { status: 400, data: { mensaje: "Las coordenadas no son validas." } } });

    // Act + Assert
    await expect(revisarCoberturaApi({ lat: 99, lng: 0 })).rejects.toThrow("Las coordenadas no son validas.");
  });
});
