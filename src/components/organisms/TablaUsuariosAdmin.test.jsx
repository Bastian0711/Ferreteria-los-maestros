import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TablaUsuariosAdmin from "./TablaUsuariosAdmin";

const USUARIOS = [
  { id: 5, nombre: "Admin", apellidos: "Maestros", correo: "admin@maestros.cl", rol: "admin", activo: true },
  { id: 6, nombre: "Valentina", apellidos: "Rojas", correo: "vendedor@maestros.cl", rol: "vendedor", activo: true },
  { id: 7, nombre: "Carlos", apellidos: "Maturana", correo: "contratista@maestros.cl", rol: "contratista", activo: true },
  { id: 8, nombre: "Camila", apellidos: "Soto", correo: "cliente@maestros.cl", rol: "cliente", activo: false },
];

function renderizar(props = {}) {
  return render(
    <TablaUsuariosAdmin usuarios={USUARIOS} idActual={5} onEditar={vi.fn()} onDesactivar={vi.fn()}
      onActivar={vi.fn()} {...props} />
  );
}

describe("TablaUsuariosAdmin", () => {
  it("ofrece Historial solo a clientes y contratistas", () => {
    // Arrange + Act
    renderizar({ onHistorial: vi.fn() });

    // Assert
    expect(screen.getAllByRole("button", { name: /Historial de/ })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Historial de Carlos Maturana" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Historial de Valentina Rojas" })).not.toBeInTheDocument();
  });

  it("entrega el usuario al pulsar Historial", async () => {
    // Arrange
    const onHistorial = vi.fn();
    renderizar({ onHistorial });

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Historial de Camila Soto" }));

    // Assert
    expect(onHistorial).toHaveBeenCalledWith(USUARIOS[3]);
  });

  it("sin onHistorial no muestra el botón; no permite desactivar la propia cuenta", () => {
    // Arrange + Act
    renderizar();

    // Assert
    expect(screen.queryByRole("button", { name: /Historial/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Desactivar" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Activar" })).toBeInTheDocument();
    expect(screen.getByText("tú")).toBeInTheDocument();
  });

  it("indica cuando no hay usuarios", () => {
    // Arrange + Act
    render(<TablaUsuariosAdmin usuarios={[]} />);

    // Assert
    expect(screen.getByText("No hay usuarios que mostrar.")).toBeInTheDocument();
  });
});
