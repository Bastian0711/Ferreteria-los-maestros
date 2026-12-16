import { useEffect, useState } from "react";
import { Alert, Row, Col, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TarjetaEstadistica from "../components/molecules/TarjetaEstadistica";
import PanelStockCritico from "../components/organisms/PanelStockCritico";
import Precio from "../components/atoms/Precio";
import Boton from "../components/atoms/Boton";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useCatalogo } from "../context/CatalogoContext";
import {
  obtenerReporteVentas,
  obtenerMasVendidos,
  obtenerComprasPorCliente,
  periodoPorDefecto,
} from "../services/reportesService";

const formatoPesos = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

// Reportes del negocio (admin y vendedor), calculados por el backend desde los pedidos guardados.
function AdminReportes() {
  useTituloPagina("Reportes");
  const navigate = useNavigate();
  const { productos } = useCatalogo();
  const [periodo, setPeriodo] = useState(periodoPorDefecto);
  const [borrador, setBorrador] = useState(periodoPorDefecto);
  const [ventas, setVentas] = useState(null);
  const [masVendidos, setMasVendidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [errorFechas, setErrorFechas] = useState("");

  // Pide los tres reportes al backend cada vez que cambia el período
  useEffect(() => {
    let vigente = true;
    Promise.all([obtenerReporteVentas(periodo), obtenerMasVendidos(periodo, 10), obtenerComprasPorCliente(periodo)])
      .then(([v, m, c]) => {
        if (!vigente) return;
        setVentas(v);
        setMasVendidos(m);
        setClientes(c);
        setError("");
      })
      .catch((fallo) => vigente && setError(fallo.message))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [periodo]);

  function aplicar(e) {
    e.preventDefault();
    if (!borrador.desde || !borrador.hasta) {
      setErrorFechas("Indica ambas fechas.");
      return;
    }
    if (borrador.desde > borrador.hasta) {
      setErrorFechas("La fecha desde no puede ser posterior a la fecha hasta.");
      return;
    }
    setErrorFechas("");
    setCargando(true);
    setPeriodo({ ...borrador });
  }

  const criticos = productos.filter((p) => p.stock <= p.stockMinimo);

  return (
    <PlantillaAdmin>
      <h1 className="h3 mb-3">Reportes</h1>

      <Form onSubmit={aplicar} noValidate className="d-flex flex-wrap align-items-end gap-2 mb-3">
        <div>
          <label htmlFor="reporte-desde" className="form-label">Desde</label>
          <input id="reporte-desde" type="date" className="form-control" value={borrador.desde}
            onChange={(e) => setBorrador({ ...borrador, desde: e.target.value })} />
        </div>
        <div>
          <label htmlFor="reporte-hasta" className="form-label">Hasta</label>
          <input id="reporte-hasta" type="date" className="form-control" value={borrador.hasta}
            onChange={(e) => setBorrador({ ...borrador, hasta: e.target.value })} />
        </div>
        <Boton texto="Ver reporte" type="submit" disabled={cargando} />
      </Form>
      {errorFechas && <Alert variant="warning">{errorFechas}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      {cargando && <p className="text-muted" role="status">Cargando reportes...</p>}

      {ventas && (
        <>
          <Row className="g-3 mb-4">
            <Col xs={12} sm={6} xl={3}>
              <TarjetaEstadistica claseValor="fs-3" titulo="Total vendido" valor={formatoPesos.format(ventas.totalVendido)} variante="success"
                detalle="Sin pedidos anulados" />
            </Col>
            <Col xs={12} sm={6} xl={3}>
              <TarjetaEstadistica claseValor="fs-3" titulo="Pedidos" valor={ventas.pedidosVigentes}
                detalle={`${ventas.cantidadPedidos - ventas.pedidosVigentes} ${ventas.cantidadPedidos - ventas.pedidosVigentes === 1 ? "anulado" : "anulados"}`} />
            </Col>
            <Col xs={12} sm={6} xl={3}>
              <TarjetaEstadistica claseValor="fs-3" titulo="Ticket promedio" valor={formatoPesos.format(ventas.ticketPromedio)} variante="info" />
            </Col>
            <Col xs={12} sm={6} xl={3}>
              <TarjetaEstadistica claseValor="fs-3" titulo="Cuenta corriente" valor={formatoPesos.format(ventas.totalCuentaCorriente)}
                variante="warning" detalle="Pago pendiente a fin de mes" />
            </Col>
          </Row>

          <Row className="g-4">
            <Col xs={12} lg={5}>
              <section className="card card-body shadow-sm border-0 h-100">
                <h2 className="h5">Pedidos por estado</h2>
                <table className="table table-sm mb-0">
                  <thead>
                    <tr><th>Estado</th><th className="text-end">Pedidos</th><th className="text-end">Monto</th></tr>
                  </thead>
                  <tbody>
                    {ventas.porEstado.map((fila) => (
                      <tr key={fila.estado}>
                        <td>{fila.estado}</td>
                        <td className="text-end">{fila.cantidad}</td>
                        <td className="text-end"><Precio valor={fila.total} className="" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </Col>
            <Col xs={12} lg={7}>
              <section className="card card-body shadow-sm border-0 h-100">
                <h2 className="h5">Productos más vendidos</h2>
                {masVendidos.length === 0 ? (
                  <p className="text-muted mb-0">No hay ventas en este período.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm mb-0">
                      <thead>
                        <tr><th>Producto</th><th className="text-end">Unidades</th><th className="text-end">Monto</th></tr>
                      </thead>
                      <tbody>
                        {masVendidos.map((fila) => (
                          <tr key={fila.codigo}>
                            <td>{fila.codigo} · {fila.nombre}</td>
                            <td className="text-end">{fila.unidades}</td>
                            <td className="text-end"><Precio valor={fila.total} className="" /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </Col>
            <Col xs={12} lg={7}>
              <section className="card card-body shadow-sm border-0 h-100">
                <h2 className="h5">Compras por cliente</h2>
                {clientes.length === 0 ? (
                  <p className="text-muted mb-0">No hay compras en este período.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-0">
                      <thead>
                        <tr><th>Cliente</th><th className="text-end">Pedidos</th><th className="text-end">Total</th><th></th></tr>
                      </thead>
                      <tbody>
                        {clientes.map((fila) => (
                          <tr key={fila.idUsuario}>
                            <td>
                              {fila.nombre}
                              {fila.correo && <div className="small text-muted">{fila.correo}</div>}
                            </td>
                            <td className="text-end">{fila.cantidadPedidos}</td>
                            <td className="text-end"><Precio valor={fila.totalComprado} className="" /></td>
                            <td className="text-end">
                              <Boton texto="Historial" variante="outline-secondary btn-sm"
                                aria-label={`Historial de ${fila.nombre}`}
                                onClick={() => navigate(`/admin/clientes/${fila.idUsuario}`, { state: { nombre: fila.nombre } })} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </Col>
            <Col xs={12} lg={5}>
              <section className="card card-body shadow-sm border-0 h-100">
                <h2 className="h5">Stock crítico ({criticos.length})</h2>
                <PanelStockCritico productos={criticos} />
              </section>
            </Col>
          </Row>
        </>
      )}
    </PlantillaAdmin>
  );
}

export default AdminReportes;
