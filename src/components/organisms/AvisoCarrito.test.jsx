import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AvisoCarrito from "./AvisoCarrito";

const EXITO = { id: 1, exito: true, titulo: "Agregado al carrito", mensaje: '"Cemento" se agregó a tu solicitud.' };
const SIN_STOCK = { id: 2, exito: false, titulo: "Sin stock suficiente", mensaje: 'No hay más stock disponible de "Cemento".' };

describe("AvisoCarrito", () => {
  it("no muestra nada sin aviso", () => {
    // Arrange + Act
    render(<AvisoCarrito aviso={null} onCerrar={vi.fn()} />);

    // Assert
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("muestra el aviso de éxito con el botón Ver carrito", async () => {
    // Arrange
    const onVerCarrito = vi.fn();
    render(<AvisoCarrito aviso={EXITO} onCerrar={vi.fn()} onVerCarrito={onVerCarrito} />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Ver carrito" }));

    // Assert
    expect(screen.getByRole("alert")).toHaveTextContent("Agregado al carrito");
    expect(onVerCarrito).toHaveBeenCalledTimes(1);
  });

  it("el aviso sin stock no ofrece ir al carrito", () => {
    // Arrange + Act
    render(<AvisoCarrito aviso={SIN_STOCK} onCerrar={vi.fn()} onVerCarrito={vi.fn()} />);

    // Assert
    expect(screen.getByRole("alert")).toHaveTextContent("No hay más stock disponible");
    expect(screen.queryByRole("button", { name: "Ver carrito" })).not.toBeInTheDocument();
  });

  it("se cierra con la X", async () => {
    // Arrange
    const onCerrar = vi.fn();
    render(<AvisoCarrito aviso={EXITO} onCerrar={onCerrar} />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Cerrar aviso" }));

    // Assert
    expect(onCerrar).toHaveBeenCalled();
  });

  it("se cierra solo después de unos segundos", () => {
    // Arrange
    vi.useFakeTimers();
    const onCerrar = vi.fn();
    render(<AvisoCarrito aviso={EXITO} onCerrar={onCerrar} />);

    // Act
    vi.advanceTimersByTime(4100);

    // Assert
    expect(onCerrar).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
