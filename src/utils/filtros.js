//quita las tildes en el filtro
function normalizar(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

// Filtra por categoría, subcategoría y texto en el nombre o la marca
export function filtrarProductos(productos, { texto = "", categoriaId = "", subcategoria = "" } = {}) {
  const buscado = normalizar(texto);

  return productos.filter((producto) => {
    const coincideCategoria = !categoriaId || producto.categoriaId === categoriaId;
    const coincideSubcategoria = !subcategoria || producto.subcategoria === subcategoria;
    const coincideTexto =
      !buscado ||
      normalizar(producto.nombre).includes(buscado) ||
      normalizar(producto.marca).includes(buscado);

    return coincideCategoria && coincideSubcategoria && coincideTexto;
  });
}

// Subcategorías distintas de los productos (de una categoría, si se indica), ordenadas alfabéticamente
export function subcategoriasDe(productos, categoriaId = "") {
  const nombres = productos
    .filter((p) => p.subcategoria && (!categoriaId || p.categoriaId === categoriaId))
    .map((p) => p.subcategoria);
  return [...new Set(nombres)].sort((a, b) => a.localeCompare(b, "es"));
}
