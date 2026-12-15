import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import PieDePagina from "./PieDePagina";

describe("PieDePagina", () => {
  it("muestra el año recibido y la ubicación", () => {
    // Arrange + Act
    render(<PieDePagina anio={2030} />);

    // Assert
    expect(screen.getByText("© 2030 Ferretería Los Maestros")).toBeInTheDocument();
    expect(screen.getByText(/La Serena/)).toBeInTheDocument();
  });

  it("usa el año actual si no se entrega ninguno", () => {
    // Arrange
    const anioActual = new Date().getFullYear();

    // Act
    render(<PieDePagina />);

    // Assert
    expect(screen.getByText(`© ${anioActual} Ferretería Los Maestros`)).toBeInTheDocument();
  });

  it("navega sin recargar cuando recibe onNavegar", async () => {
    // Arrange
    const onNavegar = vi.fn();
    render(<PieDePagina onNavegar={onNavegar} />);

    // Act
    await userEvent.click(screen.getByRole("link", { name: "Blog" }));

    // Assert
    expect(onNavegar).toHaveBeenCalledWith("/blog");
  });

  it("sin onNavegar deja enlaces normales", () => {
    // Arrange + Act
    render(<PieDePagina />);

    // Assert
    expect(screen.getByRole("link", { name: "Zona de despacho" })).toHaveAttribute("href", "/cobertura");
  });
});
