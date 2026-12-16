import { useState } from "react";
import { Alert, Form, Modal } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import Boton from "../components/atoms/Boton";
import CampoFormulario from "../components/molecules/CampoFormulario";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useCatalogo } from "../context/CatalogoContext";
import { crearCategoria, actualizarCategoria, eliminarCategoria } from "../services/productosService";

function validarNombre(nombre) {
  const limpio = nombre.trim();
  if (limpio.length < 3 || limpio.length > 50) return "El nombre debe tener entre 3 y 50 caracteres.";
  return "";
}

// CRUD de categorías (solo admin). Después de cada cambio se recarga el catálogo para que se vea en la tienda.
// El backend responde 409 si el nombre ya existe o si la categoría tiene productos.
function AdminCategorias() {
  useTituloPagina("Categorías");
  const { categorias, productos, recargar } = useCatalogo();
  const [nombreNueva, setNombreNueva] = useState("");
  const [errorNueva, setErrorNueva] = useState("");
  const [editando, setEditando] = useState(null); // { id, nombre }
  const [errorEdicion, setErrorEdicion] = useState("");
  const [porEliminar, setPorEliminar] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cantidadPorCategoria = (id) => productos.filter((p) => p.categoriaId === id).length;

  async function ejecutar(accion, mensajeExito) {
    setEnviando(true);
    setAviso(null);
    try {
      await accion();
      await recargar();
      setAviso({ variante: "success", mensaje: mensajeExito });
      return true;
    } catch (error) {
      setAviso({ variante: "danger", mensaje: error.message });
      return false;
    } finally {
      setEnviando(false);
    }
  }

  async function crear(e) {
    e.preventDefault();
    const error = validarNombre(nombreNueva);
    setErrorNueva(error);
    if (error) return;
    const nombre = nombreNueva.trim();
    if (await ejecutar(() => crearCategoria(nombre), `Se creó la categoría "${nombre}".`)) {
      setNombreNueva("");
    }
  }

  async function guardarEdicion() {
    const error = validarNombre(editando.nombre);
    setErrorEdicion(error);
    if (error) return;
    const nombre = editando.nombre.trim();
    if (await ejecutar(() => actualizarCategoria(editando.id, nombre), `La categoría ahora se llama "${nombre}".`)) {
      setEditando(null);
    }
  }

  async function confirmarEliminar() {
    const categoria = porEliminar;
    setPorEliminar(null);
    await ejecutar(() => eliminarCategoria(categoria.id), `Se eliminó la categoría "${categoria.nombre}".`);
  }

  return (
    <PlantillaAdmin>
      <h1 className="h3 mb-4">Categorías</h1>

      {aviso && (
        <Alert variant={aviso.variante} dismissible onClose={() => setAviso(null)}>
          {aviso.mensaje}
        </Alert>
      )}

      <Form onSubmit={crear} noValidate className="card card-body shadow-sm border-0 mb-4">
        <h2 className="h5">Nueva categoría</h2>
        <div className="d-flex flex-wrap gap-2 align-items-start">
          <div className="flex-grow-1">
            <CampoFormulario
              id="categoria-nueva"
              label="Nombre"
              value={nombreNueva}
              onChange={(e) => setNombreNueva(e.target.value)}
              error={errorNueva}
            />
          </div>
          <div className="pt-md-4 mt-md-2">
            <Boton texto="Crear categoría" type="submit" disabled={enviando} />
          </div>
        </div>
      </Form>

      <div className="card shadow-sm border-0">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Id</th>
                <th>Nombre</th>
                <th className="text-end">Productos</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((categoria) => {
                const cantidad = cantidadPorCategoria(categoria.id);
                const enEdicion = editando && editando.id === categoria.id;
                return (
                  <tr key={categoria.id}>
                    <td>{categoria.id}</td>
                    <td>
                      {enEdicion ? (
                        <>
                          <label htmlFor={`editar-${categoria.id}`} className="visually-hidden">
                            Nuevo nombre de {categoria.nombre}
                          </label>
                          <input
                            id={`editar-${categoria.id}`}
                            className={`form-control form-control-sm ${errorEdicion ? "is-invalid" : ""}`}
                            value={editando.nombre}
                            onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
                          />
                          {errorEdicion && <div className="invalid-feedback">{errorEdicion}</div>}
                        </>
                      ) : (
                        categoria.nombre
                      )}
                    </td>
                    <td className="text-end">{cantidad}</td>
                    <td className="text-end text-nowrap">
                      {enEdicion ? (
                        <>
                          <Boton texto="Guardar" variante="primary btn-sm me-1" disabled={enviando} onClick={guardarEdicion} />
                          <Boton texto="Cancelar" variante="outline-secondary btn-sm" onClick={() => setEditando(null)} />
                        </>
                      ) : (
                        <>
                          <Boton
                            texto="Renombrar"
                            variante="outline-primary btn-sm me-1"
                            onClick={() => {
                              setErrorEdicion("");
                              setEditando({ id: categoria.id, nombre: categoria.nombre });
                            }}
                          />
                          <Boton
                            texto="Eliminar"
                            variante="outline-danger btn-sm"
                            onClick={() => setPorEliminar(categoria)}
                          />
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal show={Boolean(porEliminar)} onHide={() => setPorEliminar(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Eliminar categoría</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          ¿Eliminar la categoría "{porEliminar ? porEliminar.nombre : ""}"? Solo se puede eliminar si no tiene productos.
        </Modal.Body>
        <Modal.Footer>
          <Boton texto="Cancelar" variante="outline-secondary" onClick={() => setPorEliminar(null)} />
          <Boton texto="Sí, eliminar" variante="danger" onClick={confirmarEliminar} />
        </Modal.Footer>
      </Modal>
    </PlantillaAdmin>
  );
}

export default AdminCategorias;
