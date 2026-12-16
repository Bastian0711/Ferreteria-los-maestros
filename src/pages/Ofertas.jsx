import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import GrillaProductos from "../components/organisms/GrillaProductos";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useCatalogo } from "../context/CatalogoContext";
import { useCarrito } from "../context/CarritoContext";
import { useAgregarAlCarrito } from "../hooks/useAgregarAlCarrito";
import AvisoCarrito from "../components/organisms/AvisoCarrito";
import { estaEnOferta } from "../utils/precios";
import { conStockDisponible } from "../utils/carrito";

function Ofertas() {
  useTituloPagina("Ofertas");
  const navigate = useNavigate();
  const { productos } = useCatalogo();
  const { items } = useCarrito();
  const { agregarProducto, aviso, cerrarAviso } = useAgregarAlCarrito(productos);

  const ofertas = conStockDisponible(productos, items).filter(estaEnOferta);



  return (
    <PlantillaPublica>
      <Container className="py-4">
        <h1 className="mb-3">Ofertas</h1>
        <p className="text-muted">
          {ofertas.length} {ofertas.length === 1 ? "producto en oferta" : "productos en oferta"}
        </p>


        <GrillaProductos
          productos={ofertas}
          mensajeVacio="Por ahora no hay productos en oferta."
          onAgregar={agregarProducto}
          onVerDetalle={(codigo) => navigate(`/producto/${codigo}`)}
        />
      </Container>
      <AvisoCarrito aviso={aviso} onCerrar={cerrarAviso} onVerCarrito={() => navigate("/carrito")} />
    </PlantillaPublica>
  );
}

export default Ofertas;