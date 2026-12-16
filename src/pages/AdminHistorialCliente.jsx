import { useEffect, useState } from "react";
import { Alert } from "react-bootstrap";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import UltimosPedidos from "../components/organisms/UltimosPedidos";
import Precio from "../components/atoms/Precio";
import Boton from "../components/atoms/Boton";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { listarPedidos, ESTADO_ANULADO } from "../services/pedidosService";

// Historial de compras de un cliente para el personal: GET /pedidos?usuario={id}
function AdminHistorialCliente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const nombre = location.state && location.state.nombre ? location.state.nombre : `Usuario ${id}`;
  useTituloPagina(`Historial de ${nombre}`);
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    listarPedidos({ usuario: id })
      .then((lista) => vigente && setPedidos(lista))
      .catch((fallo) => vigente && setError(fallo.message))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [id]);

  const total = pedidos.filter((p) => p.estado !== ESTADO_ANULADO).reduce((suma, p) => suma + p.total, 0);

  return (
    <PlantillaAdmin>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Historial de {nombre}</h1>
        <Boton texto="Volver a reportes" variante="outline-secondary" onClick={() => navigate("/admin/reportes")} />
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {cargando ? (
        <p className="text-muted" role="status">Cargando historial...</p>
      ) : (
        <>
          <p>
            {pedidos.length} {pedidos.length === 1 ? "pedido" : "pedidos"} · Total comprado (sin anulados):{" "}
            <Precio valor={total} className="fw-semibold" />
          </p>
          <div className="card card-body shadow-sm border-0">
            <UltimosPedidos pedidos={pedidos} onVer={(numero) => navigate(`/pedido/${numero}`)} />
          </div>
        </>
      )}
    </PlantillaAdmin>
  );
}

export default AdminHistorialCliente;
