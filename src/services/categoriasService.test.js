import { vi } from "vitest";
import { crearCategoria, actualizarCategoria, eliminarCategoria, adaptarProducto, aProductoApi } from "./productosService";
import { apiCatalogo } from "./api";

vi.mock("./api", async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, apiCatalogo: { post: vi.fn(), put: vi.fn(), delete: vi.fn() } };
});

describe("categorías y subcategorías (productosService)", () => {
  beforeEach(() => {
    apiCatalogo.post.mockReset();
    apiCatalogo.put.mockReset();
    apiCatalogo.delete.mockReset();
  });

  it("crea una categoría con POST /categorias y deja el id como texto", async () => {
    // Arrange
    apiCatalogo.post.mockResolvedValue({ data: { id: 11, nombre: "Jardinería" } });

    // Act
    const creada = await crearCategoria("Jardinería");

    // Assert
    expect(apiCatalogo.post).toHaveBeenCalledWith("/categorias", { nombre: "Jardinería" });
    expect(creada).toEqual({ id: "11", nombre: "Jardinería" });
  });

  it("renombra con PUT /categorias/{id}", async () => {
    // Arrange
    apiCatalogo.put.mockResolvedValue({ data: { id: 2, nombre: "Pinturas y barnices" } });

    // Act
    await actualizarCategoria("2", "Pinturas y barnices");

    // Assert
    expect(apiCatalogo.put).toHaveBeenCalledWith("/categorias/2", { nombre: "Pinturas y barnices" });
  });

  it("muestra el 409 del backend al eliminar una categoría con productos", async () => {
    // Arrange
    apiCatalogo.delete.mockRejectedValue({
      response: { status: 409, data: { mensaje: "La categoria tiene productos asociados." } },
    });

    // Act + Assert
    await expect(eliminarCategoria("1")).rejects.toThrow("La categoria tiene productos asociados.");
  });

  it("adapta y envía la subcategoría (vacía se envía como null)", () => {
    // Act + Assert
    expect(adaptarProducto({ codigo: "MC001", categoriaId: 1, subcategoria: "Cementos" }).subcategoria).toBe("Cementos");
    expect(adaptarProducto({ codigo: "MC001", categoriaId: 1 }).subcategoria).toBe("");
    expect(aProductoApi({ categoriaId: "1", subcategoria: "  Taladros " }).subcategoria).toBe("Taladros");
    expect(aProductoApi({ categoriaId: "1", subcategoria: "" }).subcategoria).toBeNull();
  });
});
