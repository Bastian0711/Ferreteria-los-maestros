import { Container } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import ListaCategorias from "../components/organisms/ListaCategorias";
import SeccionProductos from "../components/organisms/SeccionProductos";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useAuth } from "../context/AuthContext";
import { useCatalogo } from "../context/CatalogoContext";
import { useCarrito } from "../context/CarritoContext";
import { useAgregarAlCarrito } from "../hooks/useAgregarAlCarrito";
import AvisoCarrito from "../components/organisms/AvisoCarrito";
import { estaEnOferta } from "../utils/precios";
import { conStockDisponible } from "../utils/carrito";

const CANTIDAD_POR_BLOQUE = 3;

function Inicio() {
  useTituloPagina("Inicio");
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { productos, categorias } = useCatalogo();
  const { items } = useCarrito();
  const { agregarProducto, aviso, cerrarAviso } = useAgregarAlCarrito(productos);

  const disponibles = conStockDisponible(productos, items);
  const ofertas = disponibles.filter(estaEnOferta).slice(0, CANTIDAD_POR_BLOQUE);
  const destacados = disponibles.filter((p) => p.destacado).slice(0, CANTIDAD_POR_BLOQUE);



  return (
    <PlantillaPublica>
      <Container className="py-5">
        <div className="text-center mb-5">
          <h1 className="mb-3">Ferretería Los Maestros</h1>
          <p className="lead mb-4">
            Materiales de construcción, herramientas y ferretería general.
            22 años atendiendo a La Serena.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/catalogo" className="btn btn-primary">
              Ver catálogo
            </Link>
            {!usuario && (
              <Link to="/login" className="btn btn-outline-primary">
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>


        <section className="py-4">
          <h2 className="h3 mb-3">Categorías</h2>
          <ListaCategorias
            categorias={categorias}
            onElegir={(id) => navigate(`/catalogo?categoria=${id}`)}
          />
        </section>

        <SeccionProductos
          titulo="Ofertas"
          productos={ofertas}
          onAgregar={agregarProducto}
          onVerDetalle={(codigo) => navigate(`/producto/${codigo}`)}
          onVerTodos={() => navigate("/catalogo")}
        />
        <SeccionProductos
          titulo="Productos destacados"
          productos={destacados}
          onAgregar={agregarProducto}
          onVerDetalle={(codigo) => navigate(`/producto/${codigo}`)}
        />
      </Container>
      <AvisoCarrito aviso={aviso} onCerrar={cerrarAviso} onVerCarrito={() => navigate("/carrito")} />
    </PlantillaPublica>
  );
}

export default Inicio;
