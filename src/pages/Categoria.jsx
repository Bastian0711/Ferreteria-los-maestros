import { Container } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import GrillaProductos from "../components/organisms/GrillaProductos";
import MensajeNoEncontrado from "../components/organisms/MensajeNoEncontrado";
import Boton from "../components/atoms/Boton";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useCatalogo } from "../context/CatalogoContext";
import { useCarrito } from "../context/CarritoContext";
import { useAgregarAlCarrito } from "../hooks/useAgregarAlCarrito";
import AvisoCarrito from "../components/organisms/AvisoCarrito";
import { filtrarProductos } from "../utils/filtros";
import { conStockDisponible } from "../utils/carrito";

function Categoria() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { productos, categorias, cargando } = useCatalogo();
  const { items } = useCarrito();
  const { agregarProducto, aviso, cerrarAviso } = useAgregarAlCarrito(productos);

  const categoria = categorias.find((c) => c.id === id);

  useTituloPagina(categoria ? categoria.nombre : "Categoría no encontrada");



  // Mientras llega el catálogo desde la API, todavía no se sabe si existe
  if (cargando) {
    return (
      <PlantillaPublica>
        <p className="text-center text-muted py-5">Cargando...</p>
      </PlantillaPublica>
    );
  }

  if (!categoria) {
    return (
      <PlantillaPublica>
        <div className="py-5">
          <MensajeNoEncontrado
            codigo="404"
            titulo="Categoría no encontrada"
            descripcion="La categoría que buscas no existe."
            textoBoton="Ver categorías"
            onVolver={() => navigate("/categorias")}
          />
        </div>
      </PlantillaPublica>
    );
  }

  const delaCategoria = filtrarProductos(conStockDisponible(productos, items), { categoriaId: id });

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <h1 className="mb-3">{categoria.nombre}</h1>
        <p className="text-muted">
          {delaCategoria.length} {delaCategoria.length === 1 ? "producto" : "productos"}
        </p>


        <GrillaProductos
          productos={delaCategoria}
          mensajeVacio="Esta categoría todavía no tiene productos."
          onAgregar={agregarProducto}
          onVerDetalle={(codigo) => navigate(`/producto/${codigo}`)}
        />

        <div className="mt-4">
          <Boton
            texto="Ver todas las categorías"
            variante="outline-primary"
            onClick={() => navigate("/categorias")}
          />
        </div>
      </Container>
      <AvisoCarrito aviso={aviso} onCerrar={cerrarAviso} onVerCarrito={() => navigate("/carrito")} />
    </PlantillaPublica>
  );
}

export default Categoria;