// Simula un clic sobre el mapa simulado (ver el mock de react-leaflet en setupTests.js)
export function simularClicMapa(lat, lng) {
  globalThis.__manejadoresMapa.click({ latlng: { lat, lng } });
}
