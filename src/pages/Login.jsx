import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "react-bootstrap";
import FormularioLogin from "../components/organisms/FormularioLogin";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useAuth } from "../context/AuthContext";
import PlantillaPublica from "../components/templates/PlantillaPublica";

// Pantalla de inicio según el rol
const DESTINO_POR_ROL = {
  admin: "/admin/productos",
  vendedor: "/admin",
  contratista: "/catalogo",
  cliente: "/catalogo",
};

function Login() {
  useTituloPagina("Iniciar sesión");
  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSesion, motivoCierre } = useAuth();
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function manejarLogin(datos) {
    setError("");
    setCargando(true);
    try {
      const usuario = await iniciarSesion(datos.correo, datos.contrasena);
      if (!usuario) {
        setError("Correo o contraseña incorrectos.");
        return;
      }
      // Si venía de una página que exige sesión (por ejemplo, el checkout), vuelve a ella
      const desde = location.state && location.state.desde;
      navigate(desde || DESTINO_POR_ROL[usuario.rol] || "/catalogo");
    } catch (e) {
      // Sin conexión con el servidor u otro error del backend
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <PlantillaPublica>
      <div className="py-5">
        {motivoCierre && (
          <Alert variant="warning" className="mx-auto mb-4" style={{ maxWidth: 480 }}>
            {motivoCierre}
          </Alert>
        )}
        <FormularioLogin onLogin={manejarLogin} error={error} cargando={cargando} />
      </div>
    </PlantillaPublica>
  );
}

export default Login;
