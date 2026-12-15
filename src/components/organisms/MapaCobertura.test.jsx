import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MapaCobertura from "./MapaCobertura";
import { simularClicMapa } from "../../test/mapaDePrueba";

describe("MapaCobertura", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("muestra el mapa con la ubicación del local", () => {
    // Arrange + Act
    render(<MapaCobertura />);

    // Assert
    expect(screen.getByTestId("mapa")).toBeInTheDocument();
    expect(screen.getByText("Ferretería Los Maestros")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Usar mi ubicación" })).toBeInTheDocument();
  });

  it("confirma la cobertura al marcar una obra cercana", () => {
    // Arrange
    render(<MapaCobertura />);

    // Act
    act(() => simularClicMapa(-29.91, -71.24));

    // Assert
    expect(screen.getByRole("status")).toHaveTextContent("dentro de la zona de despacho");
    expect(screen.getByText("Tu obra")).toBeInTheDocument();
  });

  it("avisa que una obra lejana queda fuera de la zona", () => {
    // Arrange
    render(<MapaCobertura />);

    // Act
    act(() => simularClicMapa(-30.6036, -71.1996));

    // Assert
    expect(screen.getByRole("status")).toHaveTextContent("fuera de la zona de despacho");
  });

  it("usa la ubicación del teléfono si el navegador la entrega", async () => {
    // Arrange
    const getCurrentPosition = vi.fn((exito) => exito({ coords: { latitude: -29.9, longitude: -71.25 } }));
    vi.stubGlobal("navigator", { ...navigator, geolocation: { getCurrentPosition } });
    render(<MapaCobertura />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Usar mi ubicación" }));

    // Assert
    expect(getCurrentPosition).toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("dentro de la zona");
    vi.unstubAllGlobals();
  });

  it("explica qué hacer si no se puede obtener la ubicación", async () => {
    // Arrange
    const getCurrentPosition = vi.fn((_exito, fallo) => fallo(new Error("denegado")));
    vi.stubGlobal("navigator", { ...navigator, geolocation: { getCurrentPosition } });
    render(<MapaCobertura />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Usar mi ubicación" }));

    // Assert
    expect(screen.getByText(/No pudimos obtener tu ubicación/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("avisa si el navegador no tiene geolocalización", async () => {
    // Arrange
    vi.stubGlobal("navigator", { ...navigator, geolocation: undefined });
    render(<MapaCobertura />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Usar mi ubicación" }));

    // Assert
    expect(screen.getByText(/Tu navegador no permite/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
