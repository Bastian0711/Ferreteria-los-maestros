import { useState } from "react";
import { Alert } from "react-bootstrap";
import { MapContainer, TileLayer, Circle, CircleMarker, Popup, useMapEvents } from "react-leaflet";
import Boton from "../atoms/Boton";
import { FERRETERIA, RADIO_COBERTURA_KM } from "../../utils/cobertura";
import { revisarCoberturaApi } from "../../services/coberturaService";

// Escucha los clics sobre el mapa y entrega el punto marcado
function CapturaClic(props) {
  useMapEvents({
    click(evento) {
      props.onMarcar({ lat: evento.latlng.lat, lng: evento.latlng.lng });
    },
  });
  return null;
}

// Mapa con el local, la zona de despacho y la obra que marca el cliente.
// El cliente hace clic en el mapa o usa su ubicación actual (desde la obra, con el teléfono).
// La respuesta (dentro o fuera) la calcula el backend: GET /api/v1/cobertura?lat=&lng=
function MapaCobertura(props) {
  const revisar = props.revisar || revisarCoberturaApi;
  const [obra, setObra] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [consultando, setConsultando] = useState(false);
  const [error, setError] = useState("");
  const altura = props.altura || 360;

  async function marcar(punto) {
    setError("");
    setResultado(null);
    setObra(punto);
    setConsultando(true);
    try {
      setResultado(await revisar(punto));
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setConsultando(false);
    }
  }

  function usarMiUbicacion() {
    if (!navigator.geolocation) {
      setError("Tu navegador no permite obtener la ubicación. Marca la obra en el mapa.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (posicion) => marcar({ lat: posicion.coords.latitude, lng: posicion.coords.longitude }),
      () => setError("No pudimos obtener tu ubicación. Marca la obra haciendo clic en el mapa."),
      { timeout: 10000 }
    );
  }

  const centro = [FERRETERIA.lat, FERRETERIA.lng];

  return (
    <section aria-label="Mapa de cobertura de despacho">
      <div style={{ height: altura }} className="rounded overflow-hidden border mb-3">
        <MapContainer center={centro} zoom={12} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Circle center={centro} radius={RADIO_COBERTURA_KM * 1000} pathOptions={{ color: "#0d6efd", fillOpacity: 0.08 }} />
          <CircleMarker center={centro} radius={9} pathOptions={{ color: "#dc3545", fillOpacity: 0.9 }}>
            <Popup>
              <strong>{FERRETERIA.nombre}</strong>
              <br />
              {FERRETERIA.direccion}
            </Popup>
          </CircleMarker>
          {obra && (
            <CircleMarker center={[obra.lat, obra.lng]} radius={8} pathOptions={{ color: "#198754", fillOpacity: 0.9 }}>
              <Popup>Tu obra</Popup>
            </CircleMarker>
          )}
          <CapturaClic onMarcar={marcar} />
        </MapContainer>
      </div>

      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <Boton texto="Usar mi ubicación" variante="outline-primary" onClick={usarMiUbicacion} />
        <span className="small text-muted">
          o haz clic en el mapa donde está tu obra. Despachamos hasta {RADIO_COBERTURA_KM} km del local.
        </span>
      </div>

      {consultando && <p className="text-muted small" role="status">Revisando la cobertura...</p>}
      {error && <Alert variant="warning">{error}</Alert>}
      {resultado && (
        <Alert variant={resultado.dentro ? "success" : "danger"} role="status">
          {resultado.dentro
            ? `Tu obra está dentro de la zona de despacho (a ${resultado.distanciaKm} km del local).`
            : `Tu obra está fuera de la zona de despacho (a ${resultado.distanciaKm} km). Puedes elegir retiro en tienda.`}
        </Alert>
      )}
    </section>
  );
}

export default MapaCobertura;
