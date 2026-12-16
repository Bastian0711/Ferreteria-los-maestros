import { renderHook, act } from "@testing-library/react";
import { useAgregarAlCarrito } from "./useAgregarAlCarrito";
import { CarritoProvider } from "../context/CarritoContext";
import { CatalogoProvider } from "../context/CatalogoContext";
import { reiniciarBase, listarProductos } from "../data/baseDatos";

function envoltorio({ children }) {
  return (
    <CatalogoProvider>
      <CarritoProvider>{children}</CarritoProvider>
    </CatalogoProvider>
  );
}

describe("useAgregarAlCarrito", () => {
  beforeEach(() => {
    localStorage.clear();
    reiniciarBase();
  });

  it("agrega y prepara un aviso de éxito con la cantidad", () => {
    // Arrange
    const productos = listarProductos();
    const { result } = renderHook(() => useAgregarAlCarrito(productos), { wrapper: envoltorio });

    // Act
    act(() => {
      result.current.agregarProducto(productos[0].codigo, 2);
    });

    // Assert
    expect(result.current.aviso.exito).toBe(true);
    expect(result.current.aviso.mensaje).toBe(`2 × "${productos[0].nombre}" se agregó a tu solicitud.`);
  });

  it("avisa cuando no hay stock suficiente y permite cerrar el aviso", () => {
    // Arrange
    const productos = listarProductos();
    const { result } = renderHook(() => useAgregarAlCarrito(productos), { wrapper: envoltorio });

    // Act
    act(() => {
      result.current.agregarProducto(productos[0].codigo, 99999);
    });

    // Assert
    expect(result.current.aviso.exito).toBe(false);
    expect(result.current.aviso.titulo).toBe("Sin stock suficiente");
    act(() => result.current.cerrarAviso());
    expect(result.current.aviso).toBeNull();
  });
});
