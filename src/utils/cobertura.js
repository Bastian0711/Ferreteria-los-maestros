// Zona de despacho de la ferretería: un círculo alrededor del local en La Serena.
// La ubicación es referencial (el caso no entrega una dirección exacta).
export const FERRETERIA = {
  nombre: "Ferretería Los Maestros",
  direccion: "La Serena, Región de Coquimbo (ubicación referencial)",
  lat: -29.9045,
  lng: -71.2489,
};

// Radio de despacho a domicilio, en kilómetros
export const RADIO_COBERTURA_KM = 10;

const RADIO_TIERRA_KM = 6371;

function aRadianes(grados) {
  return (grados * Math.PI) / 180;
}

// Distancia en línea recta entre dos puntos { lat, lng } (fórmula de Haversine), en km
export function distanciaKm(a, b) {
  const dLat = aRadianes(b.lat - a.lat);
  const dLng = aRadianes(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(a.lat)) * Math.cos(aRadianes(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(h));
}

// Indica si un punto está dentro de la zona de despacho y a cuántos km queda del local
export function revisarCobertura(punto, radioKm = RADIO_COBERTURA_KM) {
  if (!punto || !Number.isFinite(punto.lat) || !Number.isFinite(punto.lng)) {
    return null;
  }
  const distancia = distanciaKm(FERRETERIA, punto);
  return { dentro: distancia <= radioKm, distanciaKm: Math.round(distancia * 10) / 10 };
}
