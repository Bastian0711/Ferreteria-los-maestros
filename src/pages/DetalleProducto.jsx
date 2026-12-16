import { Container } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import FichaProducto from "../components/organisms/FichaProducto";
import MensajeNoEncontrado from "../components/organisms/MensajeNoEncontrado";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useCatalogo } from "../context/CatalogoContext";
import { useCarrito } from "../context/CarritoContext";
import { useAgregarAlCarrito } from "../hooks/useAgregarAlCarrito";
import AvisoCarrito from "../components/organisms/AvisoCarrito";
import { conStockDisponible } from "../utils/carrito";

function DetalleProducto() {
  const { codigo } = useParams();
  const navigate = useNavigate();
  const { productos, categorias, cargando } = useCatalogo();
  const { items } = useCarrito();
  const { agregarProducto, aviso, cerrarAviso } = useAgregarAlCarrito(productos);

  const producto = productos.find((p) => p.codigo === codigo);
  const categoria = producto && categorias.find((c) => c.id === producto.categoriaId);

  useTituloPagina(producto ? producto.nombre : "Producto no encontrado");



  // Mientras llega el catálogo desde la API, todavía no se sabe si existe
  if (cargando) {
    return (
      <PlantillaPublica>
        <p className="text-center text-muted py-5">Cargando...</p>
      </PlantillaPublica>
    );
  }

  if (!producto) {
    return (
      <PlantillaPublica>
        <div className="py-5">
          <MensajeNoEncontrado
            codigo="404"
            titulo="Producto no encontrado"
            descripcion="El producto que buscas no existe o fue retirado del catálogo."
            textoBoton="Volver al catálogo"
            onVolver={() => navigate("/catalogo")}
          />
        </div>
      </PlantillaPublica>
    );
  }

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <FichaProducto
          producto={conStockDisponible([producto], items)[0]}
          categoriaNombre={categoria ? categoria.nombre : ""}
          onAgregar={(cantidad) => agregarProducto(producto.codigo, cantidad)}
          onVolver={() => navigate("/catalogo")}
        />
      </Container>
      <AvisoCarrito aviso={aviso} onCerrar={cerrarAviso} onVerCarrito={() => navigate("/carrito")} />
    </PlantillaPublica>
  );
}

export default DetalleProducto;
