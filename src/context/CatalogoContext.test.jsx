import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CatalogoProvider, useCatalogo } from "./CatalogoContext";
import { reiniciarBase, actualizarProducto, crearProducto, eliminarProducto } from "../data/baseDatos";

// Componente de apoyo: muestra cuántos productos hay, el stock de MC001 y un botón para recargar.
function Listado() {
  const { productos, categorias, recargar } = useCatalogo();
  const cemento = productos.find((p) => p.codigo === "MC001");

  return (
    <div>
      <p data-testid="productos">{productos.length}</p>
      <p data-testid="categorias">{categorias.length}</p>
      <p data-testid="stock">{cemento ? cemento.stock : "no existe"}</p>
      <button onClick={recargar}>Recargar</button>
    </div>
  );
}

function renderizar() {
  return render(
    <CatalogoProvider>
      <Listado />
    </CatalogoProvider>
  );
}

// Los cambios ocurren en el "servidor" (la base simulada) y la pantalla los ve al recargar
async function recargar() {
  await userEvent.click(screen.getByRole("button", { name: "Recargar" }));
}

describe("CatalogoContext", () => {
  beforeEach(() => {
    localStorage.clear();
    reiniciarBase();
  });

  it("entrega los 85 productos y las 10 categorías", () => {
    // Arrange + Act
    renderizar();

    // Assert
    expect(screen.getByTestId("productos").textContent).toBe("85");
    expect(screen.getByTestId("categorias").textContent).toBe("10");
  });

  it("muestra el stock nuevo al recargar", async () => {
    // Arrange
    renderizar();
    actualizarProducto("MC001", { stock: 3 });

    // Act
    await recargar();

    // Assert
    await waitFor(() => expect(screen.getByTestId("stock").textContent).toBe("3"));
  });

  it("muestra un producto creado al recargar", async () => {
    // Arrange
    renderizar();
    crearProducto({ codigo: "ZZ001", nombre: "Nuevo", precioVenta: 1000, stock: 5 });

    // Act
    await recargar();

    // Assert
    await waitFor(() => expect(screen.getByTestId("productos").textContent).toBe("86"));
  });

  it("quita un producto eliminado al recargar", async () => {
    // Arrange
    renderizar();
    eliminarProducto("MC001");

    // Act
    await recargar();

    // Assert
    await waitFor(() => expect(screen.getByTestId("productos").textContent).toBe("84"));
    expect(screen.getByTestId("stock").textContent).toBe("no existe");
  });

  it("useCatalogo funciona sin provider y entrega un catálogo vacío", () => {
    // Arrange + Act
    render(<Listado />);

    // Assert
    expect(screen.getByTestId("productos").textContent).toBe("0");
  });
});
