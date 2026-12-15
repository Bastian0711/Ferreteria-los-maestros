import { Container } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import MensajeNoEncontrado from "../components/organisms/MensajeNoEncontrado";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { buscarEntrada, formatearFechaEntrada } from "../data/blog";

function EntradaBlog() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const entrada = buscarEntrada(slug);
  useTituloPagina(entrada ? entrada.titulo : "Entrada no encontrada");

  return (
    <PlantillaPublica>
      <Container className="py-5" style={{ maxWidth: 760 }}>
        {entrada ? (
          <article>
            <h1 className="mb-2">{entrada.titulo}</h1>
            <p className="text-muted small">
              <time dateTime={entrada.fecha}>{formatearFechaEntrada(entrada.fecha)}</time> · {entrada.autor}
            </p>
            {entrada.parrafos.map((parrafo) => (
              <p key={parrafo.slice(0, 30)}>{parrafo}</p>
            ))}
            <Link to="/blog">← Volver al blog</Link>
          </article>
        ) : (
          <MensajeNoEncontrado
            codigo="404"
            titulo="Entrada no encontrada"
            descripcion="La entrada que buscas no existe o fue retirada."
            textoBoton="Volver al blog"
            onVolver={() => navigate("/blog")}
          />
        )}
      </Container>
    </PlantillaPublica>
  );
}

export default EntradaBlog;
