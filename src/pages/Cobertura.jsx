import { Container } from "react-bootstrap";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import MapaCobertura from "../components/organisms/MapaCobertura";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { RADIO_COBERTURA_KM } from "../utils/cobertura";

// Vista para que el contratista compruebe, antes de pedir despacho, si su obra está en el rango
function Cobertura() {
  useTituloPagina("Zona de despacho");

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="mb-3">Zona de despacho</h1>
        <p>
          Despachamos a domicilio hasta {RADIO_COBERTURA_KM} km de la ferretería. Marca tu dirección de obra en el
          mapa o usa la ubicación de tu teléfono para saber si queda dentro del rango.
        </p>
        <MapaCobertura altura={420} />
      </Container>
    </PlantillaPublica>
  );
}

export default Cobertura;
