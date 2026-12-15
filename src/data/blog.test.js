import { ENTRADAS_BLOG, buscarEntrada, formatearFechaEntrada } from "./blog";

describe("datos del blog", () => {
  it("tiene al menos dos entradas con contenido", () => {
    // Assert
    expect(ENTRADAS_BLOG.length).toBeGreaterThanOrEqual(2);
    ENTRADAS_BLOG.forEach((entrada) => {
      expect(entrada.titulo).toBeTruthy();
      expect(entrada.parrafos.length).toBeGreaterThan(0);
    });
  });

  it("busca una entrada por su slug o devuelve null", () => {
    // Act + Assert
    expect(buscarEntrada("como-elegir-cemento").titulo).toMatch(/cemento/);
    expect(buscarEntrada("no-existe")).toBeNull();
  });

  it("formatea la fecha en español", () => {
    // Act + Assert
    expect(formatearFechaEntrada("2026-11-10")).toBe("10 de noviembre de 2026");
  });
});
