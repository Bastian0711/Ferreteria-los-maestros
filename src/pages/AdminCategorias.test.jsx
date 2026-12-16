import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import AdminCategorias from "./AdminCategorias";
import { renderizarPagina } from "../test/renderizarConProveedores";
import { iniciarSesionDePrueba } from "../test/sesionDePrueba";
import { reiniciarBase } from "../data/baseDatos";
import { crearCategoria, actualizarCategoria, eliminarCategoria } from "../services/productosService";

// El catálogo sale de la base simulada; el CRUD de categorías se simula con vi.fn
vi.mock("../services/productosService", async (importOriginal) => {
  const real = await importOriginal();
  const { productosSimulados } = await import("../test/serviciosSimulados");
  return {
    ...real,
    ...productosSimulados,
    crearCategoria: vi.fn(),
    actualizarCategoria: vi.fn(),
    eliminarCategoria: vi.fn(),
  };
});

const ADMIN = { id: 1, nombre: "Administrador", correo: "admin@maestros.cl", rol: "admin" };

describe("AdminCategorias", () => {
  beforeEach(() => {
    localStorage.clear();
    reiniciarBase();
    iniciarSesionDePrueba(ADMIN);
    crearCategoria.mockReset();
    actualizarCategoria.mockReset();
    eliminarCategoria.mockReset();
  });

  it("lista las categorías con su cantidad de productos", async () => {
    // Arrange + Act
    renderizarPagina(<AdminCategorias />, { ruta: "/admin/categorias" });

    // Assert
    expect(await screen.findByRole("heading", { name: "Categorías" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Renombrar" }).length).toBeGreaterThan(0);
    expect(document.title).toBe("Categorías | Ferretería Los Maestros");
  });

  it("valida el nombre antes de crear", async () => {
    // Arrange
    renderizarPagina(<AdminCategorias />, { ruta: "/admin/categorias" });

    // Act
    await userEvent.type(await screen.findByLabelText("Nombre"), "ab");
    await userEvent.click(screen.getByRole("button", { name: "Crear categoría" }));

    // Assert
    expect(screen.getByText("El nombre debe tener entre 3 y 50 caracteres.")).toBeInTheDocument();
    expect(crearCategoria).not.toHaveBeenCalled();
  });

  it("crea una categoría y avisa", async () => {
    // Arrange
    crearCategoria.mockResolvedValue({ id: "11", nombre: "Jardinería" });
    renderizarPagina(<AdminCategorias />, { ruta: "/admin/categorias" });

    // Act
    await userEvent.type(await screen.findByLabelText("Nombre"), " Jardinería ");
    await userEvent.click(screen.getByRole("button", { name: "Crear categoría" }));

    // Assert
    expect(crearCategoria).toHaveBeenCalledWith("Jardinería");
    expect(await screen.findByText('Se creó la categoría "Jardinería".')).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });

  it("muestra el 409 si el nombre ya existe", async () => {
    // Arrange
    crearCategoria.mockRejectedValue(new Error("Ya existe una categoria llamada Pinturas."));
    renderizarPagina(<AdminCategorias />, { ruta: "/admin/categorias" });

    // Act
    await userEvent.type(await screen.findByLabelText("Nombre"), "Pinturas");
    await userEvent.click(screen.getByRole("button", { name: "Crear categoría" }));

    // Assert
    expect(await screen.findByText("Ya existe una categoria llamada Pinturas.")).toBeInTheDocument();
  });

  it("renombra una categoría en la misma fila", async () => {
    // Arrange
    actualizarCategoria.mockResolvedValue({});
    renderizarPagina(<AdminCategorias />, { ruta: "/admin/categorias" });
    const fila = (await screen.findAllByRole("row"))[1];
    await userEvent.click(within(fila).getByRole("button", { name: "Renombrar" }));
    const campo = within(fila).getByRole("textbox");

    // Act
    await userEvent.clear(campo);
    await userEvent.type(campo, "Construcción");
    await userEvent.click(within(fila).getByRole("button", { name: "Guardar" }));

    // Assert
    expect(actualizarCategoria).toHaveBeenCalledWith(expect.any(String), "Construcción");
    expect(await screen.findByText('La categoría ahora se llama "Construcción".')).toBeInTheDocument();
  });

  it("no guarda un nombre vacío al renombrar y permite cancelar", async () => {
    // Arrange
    renderizarPagina(<AdminCategorias />, { ruta: "/admin/categorias" });
    const fila = (await screen.findAllByRole("row"))[1];
    await userEvent.click(within(fila).getByRole("button", { name: "Renombrar" }));

    // Act
    await userEvent.clear(within(fila).getByRole("textbox"));
    await userEvent.click(within(fila).getByRole("button", { name: "Guardar" }));

    // Assert
    expect(within(fila).getByText("El nombre debe tener entre 3 y 50 caracteres.")).toBeInTheDocument();
    expect(actualizarCategoria).not.toHaveBeenCalled();
    await userEvent.click(within(fila).getByRole("button", { name: "Cancelar" }));
    expect(within(fila).queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("pide confirmación y muestra el 409 si la categoría tiene productos", async () => {
    // Arrange
    eliminarCategoria.mockRejectedValue(new Error("La categoria tiene productos asociados."));
    renderizarPagina(<AdminCategorias />, { ruta: "/admin/categorias" });
    const fila = (await screen.findAllByRole("row"))[1];

    // Act
    await userEvent.click(within(fila).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Sí, eliminar" }));

    // Assert
    expect(eliminarCategoria).toHaveBeenCalled();
    expect(await screen.findByText("La categoria tiene productos asociados.")).toBeInTheDocument();
  });

  it("elimina una categoría vacía después de confirmar", async () => {
    // Arrange
    eliminarCategoria.mockResolvedValue(undefined);
    renderizarPagina(<AdminCategorias />, { ruta: "/admin/categorias" });
    const fila = (await screen.findAllByRole("row"))[1];

    // Act
    await userEvent.click(within(fila).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Sí, eliminar" }));

    // Assert
    expect(await screen.findByText(/Se eliminó la categoría/)).toBeInTheDocument();
  });
});
