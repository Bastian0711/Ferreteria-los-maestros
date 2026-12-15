import { distanciaKm, revisarCobertura, FERRETERIA, RADIO_COBERTURA_KM } from "./cobertura";

describe("distanciaKm", () => {
  it("es cero para el mismo punto", () => {
    // Arrange + Act
    const distancia = distanciaKm(FERRETERIA, FERRETERIA);

    // Assert
    expect(distancia).toBe(0);
  });

  it("calcula unos 11 km para el centro de Coquimbo", () => {
    // Arrange
    const coquimbo = { lat: -29.9533, lng: -71.3436 };

    // Act
    const distancia = distanciaKm(FERRETERIA, coquimbo);

    // Assert
    expect(distancia).toBeGreaterThan(10);
    expect(distancia).toBeLessThan(12);
  });
});

describe("revisarCobertura", () => {
  it("acepta una obra cercana al local", () => {
    // Arrange
    const obra = { lat: -29.91, lng: -71.24 };

    // Act
    const resultado = revisarCobertura(obra);

    // Assert
    expect(resultado.dentro).toBe(true);
    expect(resultado.distanciaKm).toBeLessThan(RADIO_COBERTURA_KM);
  });

  it("rechaza una obra fuera del radio (Ovalle)", () => {
    // Arrange
    const ovalle = { lat: -30.6036, lng: -71.1996 };

    // Act
    const resultado = revisarCobertura(ovalle);

    // Assert
    expect(resultado.dentro).toBe(false);
    expect(resultado.distanciaKm).toBeGreaterThan(70);
  });

  it("devuelve null si el punto no es válido", () => {
    // Arrange + Act + Assert
    expect(revisarCobertura(null)).toBeNull();
    expect(revisarCobertura({ lat: "x", lng: 1 })).toBeNull();
  });
});
