import { Toast, ToastContainer } from "react-bootstrap";
import Boton from "../atoms/Boton";

// Aviso flotante en la esquina inferior derecha: se ve aunque el usuario esté al final de la página.
// Se cierra solo a los 4 segundos o con la X.
function AvisoCarrito(props) {
  const aviso = props.aviso;

  return (
    <ToastContainer position="bottom-end" className="p-3 position-fixed" style={{ zIndex: 1080 }}>
      {aviso && (
        <Toast
          key={aviso.id}
          bg={aviso.exito ? "success" : "warning"}
          onClose={props.onCerrar}
          delay={4000}
          autohide
        >
          <Toast.Header closeLabel="Cerrar aviso">
            <strong className="me-auto"><span aria-hidden="true">{aviso.exito ? "✓ " : "⚠ "}</span>{aviso.titulo}</strong>
          </Toast.Header>
          <Toast.Body className={aviso.exito ? "text-white" : "text-dark"}>
            <p className="mb-2">{aviso.mensaje}</p>
            {aviso.exito && props.onVerCarrito && (
              <Boton texto="Ver carrito" variante="light btn-sm" onClick={props.onVerCarrito} />
            )}
          </Toast.Body>
        </Toast>
      )}
    </ToastContainer>
  );
}

export default AvisoCarrito;
