import '@testing-library/jest-dom/vitest'
import { vi, afterEach } from 'vitest'

if (!window.matchMedia) {
  window.matchMedia = (consulta) => ({
    matches: false,
    media: consulta,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })
}

// pregunta al navegador si la pantalla es chica o grande,
// y para eso usa window.matchMedia. Los navegadores reales 
// lo tienen, pero jsdom, el navegador simulado de Vitest, no
// Por eso npm run dev funcionaba perfecto y solo fallaban 
// los tests que renderizaban PlantillaAdmin

// La sesión (token) vive en sessionStorage: se limpia entre pruebas para que no dependan entre sí
afterEach(() => {
  sessionStorage.clear()
})

// En las pruebas, los servicios no llaman al backend: usan la base simulada (ver test/serviciosSimulados.js).
// Las pruebas de los servicios reales los cargan con vi.importActual.
// Al recargar, AuthContext revalida la sesión con GET /auth/me. En las pruebas el "backend"
// confirma la sesión guardada tal cual; las pruebas de AuthContext cambian este comportamiento.
vi.mock("./services/authService", async (importOriginal) => {
  const real = await importOriginal()
  const { leerSesion } = await import("./services/sesion")
  return {
    ...real,
    verificarSesion: vi.fn(async () => {
      const sesion = leerSesion()
      return sesion ? sesion.usuario : null
    }),
  }
})

vi.mock("./services/productosService", async (importOriginal) => {
  const real = await importOriginal()
  const { productosSimulados } = await import("./test/serviciosSimulados")
  return { ...real, ...productosSimulados }
})

vi.mock("./services/pedidosService", async (importOriginal) => {
  const real = await importOriginal()
  const { pedidosSimulados } = await import("./test/serviciosSimulados")
  return { ...real, ...pedidosSimulados }
})

// Leaflet necesita un navegador real (tamaños, canvas). En las pruebas el mapa se reemplaza por
// contenedores simples; useMapEvents guarda los manejadores para simular un clic con simularClicMapa().
vi.mock("react-leaflet", async () => {
  const { createElement } = await import("react")
  const contenedor = (props) => createElement("div", null, props.children)
  return {
    MapContainer: (props) => createElement("div", { "data-testid": "mapa" }, props.children),
    TileLayer: () => null,
    Circle: () => null,
    CircleMarker: contenedor,
    Popup: contenedor,
    useMapEvents: (manejadores) => {
      globalThis.__manejadoresMapa = manejadores
      return null
    },
  }
})
