import { vi } from "vitest";
import { apiUsuarios } from "./api";

// setupTests reemplaza verificarSesion; aquí se prueba la función real contra una API simulada
vi.mock("./api", async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, apiUsuarios: { get: vi.fn(), post: vi.fn() } };
});

const { verificarSesion } = await vi.importActual("./authService");

function errorHttp(status, data = {}) {
  return Object.assign(new Error(`HTTP ${status}`), { response: { status, data } });
}

describe("authService.verificarSesion", () => {
  beforeEach(() => {
    apiUsuarios.get.mockReset();
  });

  it("consulta GET /auth/me y devuelve el usuario adaptado", async () => {
    // Arrange
    apiUsuarios.get.mockResolvedValue({ data: { id: 3, correo: "contratista@maestros.cl", rol: "contratista", activo: true } });

    // Act
    const usuario = await verificarSesion();

    // Assert
    expect(apiUsuarios.get).toHaveBeenCalledWith("/auth/me");
    expect(usuario.rol).toBe("contratista");
    expect(usuario.cuentaCorriente).toBe(true);
  });

  it("devuelve null si el backend responde 401 (token inválido o cuenta desactivada)", async () => {
    // Arrange
    apiUsuarios.get.mockRejectedValue(errorHttp(401, { mensaje: "La cuenta ya no esta disponible." }));

    // Act + Assert
    expect(await verificarSesion()).toBeNull();
  });

  it("devuelve null si el backend responde 403", async () => {
    // Arrange
    apiUsuarios.get.mockRejectedValue(errorHttp(403));

    // Act + Assert
    expect(await verificarSesion()).toBeNull();
  });

  it("lanza un error legible si el backend no responde", async () => {
    // Arrange
    apiUsuarios.get.mockRejectedValue(new Error("Network Error"));

    // Act + Assert
    await expect(verificarSesion()).rejects.toThrow("No pudimos conectar con el servidor");
  });
});
