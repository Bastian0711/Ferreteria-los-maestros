// Calcula el total del carrito: suma precio × cantidad de cada línea.
export function calcularTotal(lineas) {
  let total = 0;
  for (const linea of lineas) {
    total += linea.precio * linea.cantidad;
  }
  return total;
}
