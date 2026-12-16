import { apiCatalogo, mensajeDeError } from "./api";

// Reportes de ms-catalogo (solo admin y vendedor). Fechas "AAAA-MM-DD"; sin fechas, los últimos 30 días.
async function pedir(ruta, periodo, porDefecto, extra = {}) {
  const params = { ...extra };
  if (periodo && periodo.desde) params.desde = periodo.desde;
  if (periodo && periodo.hasta) params.hasta = periodo.hasta;
  try {
    const { data } = await apiCatalogo.get(ruta, { params });
    return data;
  } catch (error) {
    throw new Error(mensajeDeError(error, porDefecto));
  }
}

export function obtenerReporteVentas(periodo) {
  return pedir("/reportes/ventas", periodo, "No pudimos cargar el reporte de ventas.");
}

export function obtenerMasVendidos(periodo, limite = 10) {
  return pedir("/reportes/mas-vendidos", periodo, "No pudimos cargar los productos más vendidos.", { limite });
}

export function obtenerComprasPorCliente(periodo) {
  return pedir("/reportes/clientes", periodo, "No pudimos cargar las compras por cliente.");
}

// Fecha local de hoy y de hace n días, en formato AAAA-MM-DD (para los campos de fecha)
export function fechaIso(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

export function periodoPorDefecto(hoy = new Date()) {
  const desde = new Date(hoy);
  desde.setDate(desde.getDate() - 29);
  return { desde: fechaIso(desde), hasta: fechaIso(hoy) };
}
