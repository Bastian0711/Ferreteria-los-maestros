import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MapaCobertura from "./MapaCobertura";
import { simularClicMapa } from "../../test/mapaDePrueba";
import { revisarCobertura } from "../../utils/cobertura";

// El backend se simula con el mismo cálculo que hace el servidor (Haversine, radio de 10 km)
const revisarSimulado = vi.fn(async (punto) => revisarCobertura(punto));

describe("MapaCobertura", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("muestra el mapa con la ubicación del local", () => {
    // Arrange + Act
    render(<MapaCobertura revisar={revisarSimulado} />);

    // Assert
    expect(screen.getByTestId("mapa")).toBeInTheDocument();
    expect(screen.getByText("Ferretería Los Maestros")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Usar mi ubicación" })).toBeInTheDocument();
  });

  it("consulta al backend y confirma la cobertura de una obra cercana", async () => {
    // Arrange
    render(<MapaCobertura revisar={revisarSimulado} />);

    // Act
    await act(async () => simularClicMapa(-29.91, -71.24));

    // Assert
    expect(revisarSimulado).toHaveBeenCalledWith({ lat: -29.91, lng: -71.24 });
    expect(await screen.findByText(/dentro de la zona de despacho/)).toBeInTheDocument();
    expect(screen.getByText("Tu obra")).toBeInTheDocument();
  });

  it("avisa que una obra lejana queda fuera de la zona", async () => {
    // Arrange
    render(<MapaCobertura revisar={revisarSimulado} />);

    // Act
    await act(async () => simularClicMapa(-30.6036, -71.1996));

    // Assert
    expect(await screen.findByText(/fuera de la zona de despacho/)).toBeInTheDocument();
  });

  it("usa la ubicación del teléfono si el navegador la entrega", async () => {
    // Arrange
    const getCurrentPosition = vi.fn((exito) => exito({ coords: { latitude: -29.9, longitude: -71.25 } }));
    vi.stubGlobal("navigator", { ...navigator, geolocation: { getCurrentPosition } });
    render(<MapaCobertura revisar={revisarSimulado} />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Usar mi ubicación" }));

    // Assert
    expect(getCurrentPosition).toHaveBeenCalled();
    expect(await screen.findByText(/dentro de la zona/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("explica qué hacer si no se puede obtener la ubicación", async () => {
    // Arrange
    const getCurrentPosition = vi.fn((_exito, fallo) => fallo(new Error("denegado")));
    vi.stubGlobal("navigator", { ...navigator, geolocation: { getCurrentPosition } });
    render(<MapaCobertura revisar={revisarSimulado} />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Usar mi ubicación" }));

    // Assert
    expect(screen.getByText(/No pudimos obtener tu ubicación/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("avisa si el navegador no tiene geolocalización", async () => {
    // Arrange
    vi.stubGlobal("navigator", { ...navigator, geolocation: undefined });
    render(<MapaCobertura revisar={revisarSimulado} />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Usar mi ubicación" }));

    // Assert
    expect(screen.getByText(/Tu navegador no permite/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("muestra el error si el backend no responde", async () => {
    // Arrange
    const revisarConError = vi.fn().mockRejectedValue(new Error("No pudimos conectar con el servidor."));
    render(<MapaCobertura revisar={revisarConError} />);

    // Act
    await act(async () => simularClicMapa(-29.91, -71.24));

    // Assert
    expect(await screen.findByText("No pudimos conectar con el servidor.")).toBeInTheDocument();
  });
});
