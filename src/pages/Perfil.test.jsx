import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import Perfil from "./Perfil";
import { renderizarPagina } from "../test/renderizarConProveedores";
import { iniciarSesionDePrueba } from "../test/sesionDePrueba";
import { actualizarUsuario } from "../services/usuariosService";
import { cambiarContrasena } from "../services/authService";
import { leerSesion } from "../services/sesion";

vi.mock("../services/usuariosService", () => ({ actualizarUsuario: vi.fn() }));
vi.mock("../services/authService", async (importOriginal) => {
  const real = await importOriginal();
  const { leerSesion: leer } = await import("../services/sesion");
  return {
    ...real,
    cambiarContrasena: vi.fn(),
    verificarSesion: vi.fn(async () => (leer() ? leer().usuario : null)),
  };
});

const CLIENTE = { id: 3, nombre: "Camila", apellidos: "Soto", correo: "cliente@maestros.cl", direccion: "Calle 1", rol: "cliente" };

describe("Perfil", () => {
  beforeEach(() => {
    actualizarUsuario.mockReset();
    cambiarContrasena.mockReset();
    iniciarSesionDePrueba(CLIENTE);
  });

  it("muestra los datos actuales; correo y rol no se pueden editar", async () => {
    // Arrange + Act
    renderizarPagina(<Perfil />, { ruta: "/perfil" });

    // Assert
    expect(await screen.findByLabelText("Nombre")).toHaveValue("Camila");
    expect(screen.getByLabelText("Correo electrónico")).toBeDisabled();
    expect(screen.getByLabelText("Rol")).toHaveValue("cliente");
    expect(screen.getByLabelText("Rol")).toBeDisabled();
  });

  it("guarda los cambios con PUT /usuarios/{id} y actualiza la sesión", async () => {
    // Arrange
    actualizarUsuario.mockResolvedValue({ ...CLIENTE, nombre: "Camila Andrea" });
    renderizarPagina(<Perfil />, { ruta: "/perfil" });
    const nombre = await screen.findByLabelText("Nombre");
    await userEvent.clear(nombre);
    await userEvent.type(nombre, "Camila Andrea");

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    // Assert
    expect(actualizarUsuario).toHaveBeenCalledWith(3, { nombre: "Camila Andrea", apellidos: "Soto", direccion: "Calle 1" });
    expect(await screen.findByText("Tus datos se guardaron correctamente.")).toBeInTheDocument();
    expect(leerSesion().usuario.nombre).toBe("Camila Andrea");
    expect(leerSesion().usuario.rol).toBe("cliente");
  });

  it("valida el nombre antes de llamar al backend", async () => {
    // Arrange
    renderizarPagina(<Perfil />, { ruta: "/perfil" });
    await userEvent.clear(await screen.findByLabelText("Nombre"));

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    // Assert
    expect(screen.getByText("El nombre debe tener al menos 2 caracteres.")).toBeInTheDocument();
    expect(actualizarUsuario).not.toHaveBeenCalled();
  });

  it("muestra el error del backend si no se puede guardar", async () => {
    // Arrange
    actualizarUsuario.mockRejectedValue(new Error("No tienes permiso para esta accion."));
    renderizarPagina(<Perfil />, { ruta: "/perfil" });
    await screen.findByLabelText("Nombre");

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    // Assert
    expect(await screen.findByText("No tienes permiso para esta accion.")).toBeInTheDocument();
  });

  it("cambia la contraseña y limpia el formulario", async () => {
    // Arrange
    cambiarContrasena.mockResolvedValue(undefined);
    renderizarPagina(<Perfil />, { ruta: "/perfil" });
    await userEvent.type(await screen.findByLabelText("Contraseña actual"), "Actual123!");
    await userEvent.type(screen.getByLabelText("Contraseña nueva"), "Nueva456!");
    await userEvent.type(screen.getByLabelText("Repite la contraseña nueva"), "Nueva456!");

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

    // Assert
    expect(cambiarContrasena).toHaveBeenCalledWith("Actual123!", "Nueva456!");
    expect(await screen.findByText("Tu contraseña se cambió correctamente.")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña actual")).toHaveValue("");
  });

  it("muestra el rechazo del backend al cambiar la contraseña", async () => {
    // Arrange
    cambiarContrasena.mockRejectedValue(new Error("La contrasena actual no es correcta."));
    renderizarPagina(<Perfil />, { ruta: "/perfil" });
    await userEvent.type(await screen.findByLabelText("Contraseña actual"), "Mala123!");
    await userEvent.type(screen.getByLabelText("Contraseña nueva"), "Nueva456!");
    await userEvent.type(screen.getByLabelText("Repite la contraseña nueva"), "Nueva456!");

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

    // Assert
    expect(await screen.findByText("La contrasena actual no es correcta.")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña actual")).toHaveValue("Mala123!");
  });
});
