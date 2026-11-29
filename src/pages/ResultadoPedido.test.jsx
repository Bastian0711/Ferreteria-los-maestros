import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ResultadoPedido from "./ResultadoPedido";
import { AuthProvider } from "../context/AuthContext";
import { reiniciarBase, crearPedido, obtenerProducto } from "../data/baseDatos";
import { iniciarSesionDePrueba } from "../test/sesionDePrueba";

const DATOS_CLIENTE = { nombre: "Camila", apellidos: "Soto Reyes", correo: "camila@correo.cl" };
const CONTRATISTA = { id: 2, nombre: "Carlos", apellidos: "Maturana", correo: "contratista@maestros.cl", rol: "contratista", cuentaCorriente: true };
const CLIENTE = { id: 3, nombre: "Camila", apellidos: "Soto Reyes", correo: "cliente@maestros.cl", rol: "cliente", cuentaCorriente: false };
const ADMIN = { id: 1, nombre: "Administrador", rol: "admin", cuentaCorriente: false };

// Crea el pedido directo en la base simulada (como si ya existiera en el servidor)
function crear(usuario, entrega = { tipo: "retiro" }) {
  return crearPedido({
    usuario,
    items: [{ codigo: "MC002", cantidad: 2 }],
    entrega,
    datosCliente: DATOS_CLIENTE,
  });
}

function renderizar(entrada) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[entrada]}>
        <Routes>
          <Route path="/pedido/:numero" element={<ResultadoPedido />} />
          <Route path="/catalogo" element={<p>Pantalla de catálogo</p>} />
          <Route path="/carrito" element={<p>Pantalla de carrito</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("ResultadoPedido", () => {
  beforeEach(() => {
    localStorage.clear();
    reiniciarBase();
  });

  it("muestra el número, el estado y el total de una solicitud propia", async () => {
    // Arrange
    const pedido = crear(CLIENTE);
    iniciarSesionDePrueba(CLIENTE);

    // Act: llega desde el checkout recién confirmada
    renderizar({ pathname: `/pedido/${pedido.numero}`, state: { recienCreada: true } });

    // Assert
    expect(await screen.findByRole("heading", { name: "¡Solicitud registrada!" })).toBeInTheDocument();
    expect(screen.getByText("FM-00001")).toBeInTheDocument();
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(screen.getAllByText("$14.980")).toHaveLength(2);
  });

  it("actualiza el título de la página con el número de solicitud", async () => {
    // Arrange
    const pedido = crear(CLIENTE);
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar(`/pedido/${pedido.numero}`);
    await screen.findByRole("heading", { name: "Solicitud FM-00001" });

    // Assert
    expect(document.title).toBe("Solicitud FM-00001 | Ferretería Los Maestros");
  });

  it("muestra el pago pendiente a fin de mes del contratista", async () => {
    // Arrange
    const pedido = crear(CONTRATISTA);
    iniciarSesionDePrueba(CONTRATISTA);

    // Act
    renderizar(`/pedido/${pedido.numero}`);

    // Assert
    expect(await screen.findByText("Pago pendiente a fin de mes")).toBeInTheDocument();
  });

  it("muestra la dirección cuando la entrega es por despacho", async () => {
    // Arrange
    const pedido = crear(CLIENTE, { tipo: "despacho", direccion: "Av. Siempre Viva 123" });
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar(`/pedido/${pedido.numero}`);

    // Assert
    expect(await screen.findByText("Despacho a domicilio: Av. Siempre Viva 123")).toBeInTheDocument();
  });

  it("no deja que un cliente vea la solicitud de otro cliente", async () => {
    // Arrange
    const pedido = crear(CONTRATISTA);
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar(`/pedido/${pedido.numero}`);

    // Assert
    expect(await screen.findByRole("heading", { name: "Solicitud no encontrada" })).toBeInTheDocument();
  });

  it("no muestra la solicitud sin iniciar sesión", () => {
    // Arrange
    const pedido = crear(CONTRATISTA);

    // Act
    renderizar(`/pedido/${pedido.numero}`);

    // Assert
    expect(screen.getByRole("heading", { name: "Solicitud no encontrada" })).toBeInTheDocument();
  });

  it("deja que el administrador vea cualquier solicitud", async () => {
    // Arrange
    const pedido = crear(CONTRATISTA);
    iniciarSesionDePrueba(ADMIN);

    // Act
    renderizar(`/pedido/${pedido.numero}`);

    // Assert: desde el historial no se muestra el mensaje de éxito, solo el detalle
    expect(await screen.findByRole("heading", { name: "Solicitud FM-00001" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "¡Solicitud registrada!" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Anular solicitud" })).not.toBeInTheDocument();
  });

  it("deja que el dueño anule una solicitud pendiente y devuelve el stock", async () => {
    // Arrange
    const stockAntes = obtenerProducto("MC002").stock;
    const pedido = crear(CLIENTE);
    iniciarSesionDePrueba(CLIENTE);
    renderizar(`/pedido/${pedido.numero}`);

    // Act
    await userEvent.click(await screen.findByRole("button", { name: "Anular solicitud" }));

    // Assert
    expect(await screen.findByText(/Anulaste la solicitud/)).toBeInTheDocument();
    expect(obtenerProducto("MC002").stock).toBe(stockAntes);
  });

  it("muestra un aviso cuando el número de solicitud no existe", async () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE);
    renderizar("/pedido/FM-99999");

    // Act
    await userEvent.click(await screen.findByRole("button", { name: "Ir al catálogo" }));

    // Assert
    expect(screen.getByText("Pantalla de catálogo")).toBeInTheDocument();
  });

  it("muestra el motivo del error recibido desde el checkout", () => {
    // Arrange + Act
    renderizar({ pathname: "/pedido/error", state: { motivo: "No hay stock suficiente para completar el pedido." } });

    // Assert
    expect(screen.getByRole("heading", { name: "No pudimos registrar tu solicitud" })).toBeInTheDocument();
    expect(screen.getByText("No hay stock suficiente para completar el pedido.")).toBeInTheDocument();
  });

  it("muestra un mensaje por defecto cuando el error no trae motivo", () => {
    // Arrange + Act
    renderizar("/pedido/error");

    // Assert
    expect(screen.getByText("No pudimos registrar tu solicitud. Inténtalo nuevamente.")).toBeInTheDocument();
  });

  it("vuelve al carrito para revisar la solicitud después de un error", async () => {
    // Arrange
    renderizar("/pedido/error");

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Revisar mi solicitud" }));

    // Assert
    expect(screen.getByText("Pantalla de carrito")).toBeInTheDocument();
  });
});
