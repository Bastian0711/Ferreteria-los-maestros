import { Container, Row, Col, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import { useTituloPagina } from "../hooks/useTituloPagina";

const VALORES = [
  { titulo: "22 años en La Serena", texto: "Negocio familiar que atiende a hogares y maestros de obra de la Región de Coquimbo." },
  { titulo: "Stock en línea", texto: "Consulta la disponibilidad real antes de venir y reserva tu material con un pedido." },
  { titulo: "Cuenta corriente", texto: "Los contratistas habilitados compran durante el mes y pagan a fin de mes." },
];

function Nosotros() {
  useTituloPagina("Nosotros");

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <Row className="g-4 align-items-center mb-4">
          <Col xs={12} lg={7}>
            <h1 className="mb-3">Nosotros</h1>
            <p className="lead">
              Ferretería Los Maestros vende materiales de construcción, herramientas eléctricas y manuales,
              gasfitería, electricidad y ferretería general en La Serena.
            </p>
            <p>
              Nos atienden el dueño, su hijo y dos empleados de planta. Nuestros clientes son particulares que
              compran para su hogar y contratistas que compran con frecuencia y en volumen. Con esta tienda en línea
              queremos que nadie tenga que llamar para saber si hay stock.
            </p>
            <Link to="/contacto" className="btn btn-primary">Cómo llegar y zona de despacho</Link>
          </Col>
        </Row>
        <Row className="g-4">
          {VALORES.map((valor) => (
            <Col key={valor.titulo} xs={12} md={4}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <Card.Title as="h2" className="h5">{valor.titulo}</Card.Title>
                  <Card.Text>{valor.texto}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </PlantillaPublica>
  );
}

export default Nosotros;
