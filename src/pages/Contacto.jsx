import { useState } from "react";
import { Container, Row, Col, Alert } from "react-bootstrap";
import FormularioContacto from "../components/organisms/FormularioContacto";
import MapaCobertura from "../components/organisms/MapaCobertura";
import { useTituloPagina } from "../hooks/useTituloPagina";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import { FERRETERIA, RADIO_COBERTURA_KM } from "../utils/cobertura";

function Contacto() {
  useTituloPagina("Contáctanos");
  const [nombreEnviado, setNombreEnviado] = useState("");

  // Es una simulación: no hay servidor que guarde los mensajes de contacto
  function manejarEnvio(datos) {
    setNombreEnviado(datos.nombre);
  }

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <Row className="g-4">
          <Col xs={12} md={5}>
            <h1 className="mb-3">Contáctanos</h1>
            <p>
              ¿Necesitas consultar por un producto o una cotización?
              Escríbenos y te respondemos a la brevedad.
            </p>
            <p className="mb-1"><strong>Ubicación:</strong> {FERRETERIA.direccion}</p>
            <p className="mb-1"><strong>Horario:</strong> lunes a sábado, 8:30 a 19:00</p>
          </Col>
          <Col xs={12} md={7}>
            {nombreEnviado && (
              <Alert variant="success" dismissible onClose={() => setNombreEnviado("")}>
                Gracias, {nombreEnviado}. Recibimos tu mensaje.
              </Alert>
            )}
            <FormularioContacto onEnviar={manejarEnvio} />
          </Col>
        </Row>

        <h2 id="como-llegar" className="h4 mt-5 mb-2">Cómo llegar y zona de despacho</h2>
        <p>
          El punto rojo es la ferretería y el círculo azul es la zona donde despachamos a domicilio
          (hasta {RADIO_COBERTURA_KM} km). Antes de pedir despacho, marca tu dirección de obra en el mapa para
          comprobar si queda dentro del rango; si no, puedes elegir retiro en tienda.
        </p>
        <MapaCobertura />
      </Container>
    </PlantillaPublica>
  );
}

export default Contacto;
