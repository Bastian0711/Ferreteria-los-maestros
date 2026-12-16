import { useState } from "react";
import { Container, Row, Col, Alert } from "react-bootstrap";
import { useNavigate, useSearchParams } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import BuscadorProductos from "../components/molecules/BuscadorProductos";
import FiltroCategoria from "../components/molecules/FiltroCategoria";
import GrillaProductos from "../components/organisms/GrillaProductos";
import Boton from "../components/atoms/Boton";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useCatalogo } from "../context/CatalogoContext";
import { useCarrito } from "../context/CarritoContext";
import { filtrarProductos, subcategoriasDe } from "../utils/filtros";
import { conStockDisponible } from "../utils/carrito";

function Catalogo() {
  useTituloPagina("Catálogo");
  const navigate = useNavigate();
  const [parametros] = useSearchParams();
  const { productos, categorias, cargando, error } = useCatalogo();
  const { agregar, items } = useCarrito();


  const [texto, setTexto] = useState("");

  const [categoriaId, setCategoriaId] = useState(parametros.get("categoria") || "");
  const [subcategoria, setSubcategoria] = useState("");
  const [aviso, setAviso] = useState(null);


  const disponibles = conStockDisponible(productos, items);
  const filtrados = filtrarProductos(disponibles, { texto, categoriaId, subcategoria });
  const subcategorias = subcategoriasDe(productos, categoriaId);
  const hayFiltros = texto !== "" || categoriaId !== "" || subcategoria !== "";

  function limpiarFiltros() {
    setTexto("");
    setCategoriaId("");
    setSubcategoria("");
  }

  // Al cambiar de categoría, la subcategoría elegida ya no aplica
  function cambiarCategoria(valor) {
    setCategoriaId(valor);
    setSubcategoria("");
  }

  function manejarAgregar(codigo) {
    const producto = productos.find((p) => p.codigo === codigo);
    const agregado = agregar(codigo, 1);

    setAviso(
      agregado
        ? { variante: "success", mensaje: `"${producto.nombre}" se agregó a tu solicitud.` }
        : { variante: "warning", mensaje: `No hay más stock disponible de "${producto.nombre}".` }
    );
  }

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <h1 className="mb-3">Catálogo</h1>

        <Row className="g-3 align-items-end">
          <Col xs={12} md={4}>
            <BuscadorProductos value={texto} onChange={(e) => setTexto(e.target.value)} />
          </Col>
          <Col xs={12} sm={6} md={3}>
            <FiltroCategoria
              categorias={categorias}
              value={categoriaId}
              onChange={(e) => cambiarCategoria(e.target.value)}
            />
          </Col>
          <Col xs={12} sm={6} md={3}>
            <FiltroCategoria
              id="filtro-subcategoria"
              label="Subcategoría"
              placeholder="Todas las subcategorías"
              categorias={subcategorias}
              value={subcategoria}
              onChange={(e) => setSubcategoria(e.target.value)}
            />
          </Col>
          <Col xs={12} md={2}>
            <div className="d-grid mb-3">
              <Boton
                texto="Limpiar filtros"
                variante="outline-secondary"
                disabled={!hayFiltros}
                onClick={limpiarFiltros}
              />
            </div>
          </Col>
        </Row>

        {error && <Alert variant="danger">{error}</Alert>}
        {cargando && <p className="text-muted">Cargando catálogo...</p>}

        {aviso && (
          <Alert variant={aviso.variante} dismissible onClose={() => setAviso(null)}>
            {aviso.mensaje}
          </Alert>
        )}

        <p className="text-muted">
          {filtrados.length} {filtrados.length === 1 ? "producto" : "productos"}
        </p>

        <GrillaProductos
          productos={filtrados}
          onAgregar={manejarAgregar}
          onVerDetalle={(codigo) => navigate(`/producto/${codigo}`)}
        />
      </Container>
    </PlantillaPublica>
  );
}

export default Catalogo;
