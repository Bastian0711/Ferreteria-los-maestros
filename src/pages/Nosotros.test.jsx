import { screen } from "@testing-library/react";
import Nosotros from "./Nosotros";
import Cobertura from "./Cobertura";
import { renderizarPagina } from "../test/renderizarConProveedores";

describe("Nosotros", () => {
  it("presenta el negocio y enlaza a la zona de despacho", () => {
    // Arrange + Act
    renderizarPagina(<Nosotros />, { ruta: "/nosotros" });

    // Assert
    expect(screen.getByRole("heading", { level: 1, name: "Nosotros" })).toBeInTheDocument();
    expect(screen.getByText("22 años en La Serena")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cómo llegar y zona de despacho" })).toHaveAttribute("href", "/contacto");
    expect(document.title).toBe("Nosotros | Ferretería Los Maestros");
  });
});

describe("Cobertura", () => {
  it("muestra el mapa para revisar la dirección de obra", () => {
    // Arrange + Act
    renderizarPagina(<Cobertura />, { ruta: "/cobertura" });

    // Assert
    expect(screen.getByRole("heading", { level: 1, name: "Zona de despacho" })).toBeInTheDocument();
    expect(screen.getByTestId("mapa")).toBeInTheDocument();
  });
});
