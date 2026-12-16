import { apiCatalogo, mensajeDeError } from "./api";

// GET /cobertura?lat=&lng= (público): el backend responde si el punto está dentro de la zona de despacho
export async function revisarCoberturaApi(punto) {
  try {
    const { data } = await apiCatalogo.get("/cobertura", { params: { lat: punto.lat, lng: punto.lng } });
    return { dentro: Boolean(data.dentro), distanciaKm: data.distanciaKm, radioKm: data.radioKm };
  } catch (error) {
    throw new Error(mensajeDeError(error, "No pudimos revisar la cobertura de despacho."));
  }
}
