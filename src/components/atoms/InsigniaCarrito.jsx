function InsigniaCarrito(props) {
    const cantidad = props.cantidad || 0;

    if (cantidad <= 0) return null;

    // key={cantidad}: al cambiar la cantidad React crea el elemento de nuevo y la animación se repite
    return (
        <span
            key={cantidad}
            className="badge bg-warning text-dark ms-1 insignia-carrito"
            aria-label={`${cantidad} productos en el carrito`}
        >
            {cantidad}
        </span>
    );
}

export default InsigniaCarrito;
