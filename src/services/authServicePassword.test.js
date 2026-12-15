import { vi } from "vitest";
import { cambiarContrasena } from "./authService";
import { apiUsuarios } from "./api";

vi.mock("./api", async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, apiUsuarios: { put: vi.fn() } };
});

describe("authService.cambiarContrasena", () => {
  beforeEach(() => {
    apiUsuarios.put.mockReset();
  });

  it("envía la contraseña actual y la nueva a PUT /auth/password", async () => {
    // Arrange
    apiUsuarios.put.mockResolvedValue({ status: 204 });

    // Act
    await cambiarContrasena("Actual123!", "Nueva456!");

    // Assert
    expect(apiUsuarios.put).toHaveBeenCalledWith("/auth/password", { passwordActual: "Actual123!", passwordNueva: "Nueva456!" });
  });

  it("no llama al backend si la contraseña nueva es débil", async () => {
    // Act + Assert
    await expect(cambiarContrasena("Actual123!", "debil")).rejects.toThrow("al menos 8 caracteres");
    expect(apiUsuarios.put).not.toHaveBeenCalled();
  });

  it("traduce el 400 del backend a un mensaje", async () => {
    // Arrange
    apiUsuarios.put.mockRejectedValue({ response: { status: 400, data: { mensaje: "La contrasena actual no es correcta." } } });

    // Act + Assert
    await expect(cambiarContrasena("Mala123!", "Nueva456!")).rejects.toThrow("La contrasena actual no es correcta.");
  });
});
