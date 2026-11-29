import { Navigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";

// Mientras se confirma la sesión con el backend (al recargar) muestra un aviso de espera.
// Sin sesión lleva a /login. Con sesión pero sin el rol pedido lleva al inicio.
// rolRequerido puede ser un rol ("admin") o varios (["admin", "vendedor"]).
// El backend vuelve a revisar el rol en cada petición: esto solo ordena la interfaz.
function RutaProtegida(props) {
  const { usuario, verificando } = useAuth();

  if (verificando) {
    return (
      <div className="d-flex justify-content-center align-items-center gap-2 py-5" role="status">
        <Spinner animation="border" size="sm" aria-hidden="true" />
        <span>Verificando tu sesión…</span>
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  const permitidos = props.rolRequerido ? [].concat(props.rolRequerido) : [];
  if (permitidos.length > 0 && !permitidos.includes(usuario.rol)) {
    return <Navigate to="/" replace />;
  }

  return props.children;
}

export default RutaProtegida;
