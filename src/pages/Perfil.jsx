import { useState } from "react";
import { Alert, Container, Row, Col } from "react-bootstrap";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import FormularioPerfil from "../components/organisms/FormularioPerfil";
import FormularioCambioContrasena from "../components/organisms/FormularioCambioContrasena";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useAuth } from "../context/AuthContext";
import { actualizarUsuario } from "../services/usuariosService";
import { cambiarContrasena } from "../services/authService";

// Perfil de la propia cuenta: PUT /usuarios/{id} (el backend solo permite el propio id o un admin)
// y PUT /auth/password. El rol no se envía: el backend responde 403 si un no-admin intenta cambiarlo.
function Perfil() {
  useTituloPagina("Mi perfil");
  const { usuario, actualizarDatosUsuario } = useAuth();
  const [aviso, setAviso] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [cambiando, setCambiando] = useState(false);

  async function guardar(datos) {
    setGuardando(true);
    setAviso(null);
    try {
      const actualizado = await actualizarUsuario(usuario.id, datos);
      actualizarDatosUsuario({
        nombre: actualizado.nombre,
        apellidos: actualizado.apellidos,
        direccion: actualizado.direccion || "",
      });
      setAviso({ variante: "success", mensaje: "Tus datos se guardaron correctamente." });
    } catch (error) {
      setAviso({ variante: "danger", mensaje: error.message });
    } finally {
      setGuardando(false);
    }
  }

  async function cambiar(actual, nueva) {
    setCambiando(true);
    setAviso(null);
    try {
      await cambiarContrasena(actual, nueva);
      setAviso({ variante: "success", mensaje: "Tu contraseña se cambió correctamente." });
      return true;
    } catch (error) {
      setAviso({ variante: "danger", mensaje: error.message });
      return false;
    } finally {
      setCambiando(false);
    }
  }

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="mb-4">Mi perfil</h1>
        {aviso && (
          <Alert variant={aviso.variante} dismissible onClose={() => setAviso(null)}>
            {aviso.mensaje}
          </Alert>
        )}
        <Row className="g-4">
          <Col xs={12} lg={6}>
            <FormularioPerfil usuario={usuario} guardando={guardando} onGuardar={guardar} />
          </Col>
          <Col xs={12} lg={6}>
            <FormularioCambioContrasena enviando={cambiando} onCambiar={cambiar} />
          </Col>
        </Row>
      </Container>
    </PlantillaPublica>
  );
}

export default Perfil;
