import { Container, Row, Col, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { ENTRADAS_BLOG, formatearFechaEntrada } from "../data/blog";

function Blog() {
  useTituloPagina("Blog");

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="mb-4">Blog</h1>
        <Row className="g-4">
          {ENTRADAS_BLOG.map((entrada) => (
            <Col key={entrada.slug} xs={12} md={6} lg={4}>
              <Card as="article" className="h-100 shadow-sm">
                <Card.Body className="d-flex flex-column">
                  <Card.Title as="h2" className="h5">{entrada.titulo}</Card.Title>
                  <p className="small text-muted mb-2">
                    <time dateTime={entrada.fecha}>{formatearFechaEntrada(entrada.fecha)}</time>
                  </p>
                  <Card.Text>{entrada.resumen}</Card.Text>
                  <Link to={`/blog/${entrada.slug}`} className="mt-auto" aria-label={`Leer: ${entrada.titulo}`}>
                    Leer más
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </PlantillaPublica>
  );
}

export default Blog;
