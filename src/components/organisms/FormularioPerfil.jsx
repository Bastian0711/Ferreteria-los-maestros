import { useState } from "react";
import { Form } from "react-bootstrap";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";

// Datos personales que el usuario puede cambiar. Correo y rol se muestran, pero no se editan aquí.
function FormularioPerfil(props) {
  const inicial = props.usuario || {};
  const [nombre, setNombre] = useState(inicial.nombre || "");
  const [apellidos, setApellidos] = useState(inicial.apellidos || "");
  const [direccion, setDireccion] = useState(inicial.direccion || "");
  const [errores, setErrores] = useState({});

  function manejarSubmit(e) {
    e.preventDefault();
    const nuevos = {};
    if (nombre.trim().length < 2) nuevos.nombre = "El nombre debe tener al menos 2 caracteres.";
    if (apellidos.trim().length < 2) nuevos.apellidos = "Los apellidos deben tener al menos 2 caracteres.";
    if (direccion.trim().length > 150) nuevos.direccion = "La dirección admite hasta 150 caracteres.";
    setErrores(nuevos);
    if (Object.keys(nuevos).length === 0) {
      props.onGuardar({ nombre: nombre.trim(), apellidos: apellidos.trim(), direccion: direccion.trim() });
    }
  }

  return (
    <Form onSubmit={manejarSubmit} noValidate className="p-4 shadow-sm rounded bg-white">
      <h2 className="h5 mb-3">Datos personales</h2>
      <div className="mb-3">
        <label htmlFor="perfil-correo" className="form-label">Correo electrónico</label>
        <input id="perfil-correo" className="form-control" value={inicial.correo || ""} readOnly disabled />
      </div>
      <div className="mb-3">
        <label htmlFor="perfil-rol" className="form-label">Rol</label>
        <input id="perfil-rol" className="form-control" value={inicial.rol || ""} readOnly disabled />
        <div className="form-text">Solo un administrador puede cambiar el rol.</div>
      </div>
      <CampoFormulario id="perfil-nombre" label="Nombre" type="text" value={nombre}
        onChange={(e) => setNombre(e.target.value)} error={errores.nombre} />
      <CampoFormulario id="perfil-apellidos" label="Apellidos" type="text" value={apellidos}
        onChange={(e) => setApellidos(e.target.value)} error={errores.apellidos} />
      <CampoFormulario id="perfil-direccion" label="Dirección" type="text" value={direccion}
        onChange={(e) => setDireccion(e.target.value)} error={errores.direccion} />
      <Boton texto={props.guardando ? "Guardando..." : "Guardar cambios"} type="submit" disabled={props.guardando} />
    </Form>
  );
}

export default FormularioPerfil;
