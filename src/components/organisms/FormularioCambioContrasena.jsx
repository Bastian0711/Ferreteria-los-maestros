import { useState } from "react";
import { Form } from "react-bootstrap";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { validarContrasena } from "../../utils/validaciones";

function FormularioCambioContrasena(props) {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [errores, setErrores] = useState({});

  async function manejarSubmit(e) {
    e.preventDefault();
    const nuevos = {};
    if (!actual) nuevos.actual = "Ingresa tu contraseña actual.";
    const errorNueva = validarContrasena(nueva);
    if (errorNueva) nuevos.nueva = errorNueva;
    else if (nueva === actual) nuevos.nueva = "La contraseña nueva debe ser distinta de la actual.";
    if (confirmacion !== nueva) nuevos.confirmacion = "Las contraseñas no coinciden.";
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    const resultado = await props.onCambiar(actual, nueva);
    if (resultado) {
      setActual("");
      setNueva("");
      setConfirmacion("");
    }
  }

  return (
    <Form onSubmit={manejarSubmit} noValidate className="p-4 shadow-sm rounded bg-white">
      <h2 className="h5 mb-3">Cambiar contraseña</h2>
      <CampoFormulario id="clave-actual" label="Contraseña actual" type="password" value={actual}
        onChange={(e) => setActual(e.target.value)} error={errores.actual} />
      <CampoFormulario id="clave-nueva" label="Contraseña nueva" type="password" value={nueva}
        onChange={(e) => setNueva(e.target.value)} error={errores.nueva} />
      <CampoFormulario id="clave-confirmacion" label="Repite la contraseña nueva" type="password" value={confirmacion}
        onChange={(e) => setConfirmacion(e.target.value)} error={errores.confirmacion} />
      <Boton texto={props.enviando ? "Cambiando..." : "Cambiar contraseña"} type="submit"
        variante="outline-primary" disabled={props.enviando} />
    </Form>
  );
}

export default FormularioCambioContrasena;
