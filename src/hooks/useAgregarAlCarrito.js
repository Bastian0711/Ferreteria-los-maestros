import { useState } from "react";
import { useCarrito } from "../context/CarritoContext";

// Agrega un producto al carrito y prepara el aviso flotante (AvisoCarrito).
// Lo usan todas las páginas que tienen el botón "Agregar", para no repetir la misma lógica.
export function useAgregarAlCarrito(productos) {
  const { agregar } = useCarrito();
  const [aviso, setAviso] = useState(null);

  function agregarProducto(codigo, cantidad = 1) {
    const producto = (productos || []).find((p) => p.codigo === codigo);
    const nombre = producto ? producto.nombre : codigo;
    const agregado = agregar(codigo, cantidad);
    setAviso({
      id: Date.now(), // un aviso nuevo aunque se agregue el mismo producto dos veces
      exito: agregado,
      titulo: agregado ? "Agregado al carrito" : "Sin stock suficiente",
      mensaje: agregado
        ? `${cantidad > 1 ? `${cantidad} × ` : ""}"${nombre}" se agregó a tu solicitud.`
        : `No hay más stock disponible de "${nombre}".`,
    });
    return agregado;
  }

  return { agregarProducto, aviso, cerrarAviso: () => setAviso(null) };
}
