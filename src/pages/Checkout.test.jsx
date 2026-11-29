import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route, useLocation, useParams } from "react-router-dom";
import { vi } from "vitest";
import Checkout from "./Checkout";
import { AuthProvider } from "../context/AuthContext";
import { CatalogoProvider } from "../context/CatalogoContext";
import { CarritoProvider } from "../context/CarritoContext";
import { reiniciarBase, obtenerProducto } from "../data/baseDatos";
import { crearPedido } from "../services/pedidosService";
import { iniciarSesionDePrueba } from "../test/sesionDePrueba";

// Servicio simulado (base del navegador), envuelto en vi.fn() para poder forzar un error en un test
vi.mock("../services/pedidosService", async (importOriginal) => {
  const original = await importOriginal();
  const { pedidosSimulados } = await import("../test/serviciosSimulados");
  return { ...original, ...pedidosSimulados, crearPedido: vi.fn(pedidosSimulados.crearPedido) };
});

const CLIENTE = {
  id: 3, nombre: "Camila", apellidos: "Soto Reyes", correo: "cliente@maestros.cl",
  rol: "cliente", direccion: "Pasaje Los Olivos 12, Coquimbo", cuentaCorriente: false,
};
const CONTRATISTA = { ...CLIENTE, id: 2, nombre: "Carlos", correo: "contratista@maestros.cl", rol: "contratista", cuentaCorriente: true };
const ADMIN = { id: 1, nombre: "Administrador", apellidos: "", correo: "admin@maestros.cl", rol: "admin" };

function guardarCarrito() {
  localStorage.setItem("ferreteria_carrito", JSON.stringify([{ codigo: "MC002", cantidad: 2 }]));
}

function Destino() {
  const { numero } = useParams();
  const location = useLocation();
  return <p>Destino {numero} {location.state && location.state.motivo}</p>;
}

function Login() {
  const location = useLocation();
  return <p>Pantalla de login desde {location.state && location.state.desde}</p>;
}

function renderizar() {
  return render(
    <AuthProvider>
      <CatalogoProvider>
        <CarritoProvider>
          <MemoryRouter initialEntries={["/checkout"]}>
            <Routes>
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/carrito" element={<p>Pantalla de carrito</p>} />
              <Route path="/login" element={<Login />} />
              <Route path="/pedido/:numero" element={<Destino />} />
            </Routes>
          </MemoryRouter>
        </CarritoProvider>
      </CatalogoProvider>
    </AuthProvider>
  );
}

function confirmar() {
  return userEvent.click(screen.getByRole("button", { name: "Confirmar solicitud" }));
}

describe("Checkout", () => {
  beforeEach(() => {
    localStorage.clear();
    reiniciarBase();
    crearPedido.mockClear();
  });

  it("pide iniciar sesión y recuerda volver al checkout", () => {
    // Arrange
    guardarCarrito();

    // Act
    renderizar();

    // Assert
    expect(screen.getByText("Pantalla de login desde /checkout")).toBeInTheDocument();
  });

  it("redirige al carrito cuando no hay productos", () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar();

    // Assert
    expect(screen.getByText("Pantalla de carrito")).toBeInTheDocument();
  });

  it("muestra el formulario y el resumen de la solicitud", () => {
    // Arrange
    guardarCarrito();
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar();

    // Assert
    expect(screen.getByRole("button", { name: "Confirmar solicitud" })).toBeInTheDocument();
    expect(screen.getByText("Cemento Melón blanco 25 kg × 2")).toBeInTheDocument();
    expect(screen.getByText("$14.980")).toBeInTheDocument();
    expect(document.title).toBe("Confirmar solicitud | Ferretería Los Maestros");
  });

  it("completa los datos con la sesión iniciada", () => {
    // Arrange
    guardarCarrito();
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar();

    // Assert
    expect(screen.getByLabelText("Nombre")).toHaveValue("Camila");
    expect(screen.getByLabelText("Correo electrónico")).toHaveValue("cliente@maestros.cl");
  });

  it("avisa del pago pendiente a fin de mes al contratista", () => {
    // Arrange
    guardarCarrito();
    iniciarSesionDePrueba(CONTRATISTA);

    // Act
    renderizar();

    // Assert
    expect(screen.getByText(/pago pendiente a fin de mes/i)).toBeInTheDocument();
  });

  it("no deja comprar a una cuenta de administración", () => {
    // Arrange
    guardarCarrito();
    iniciarSesionDePrueba(ADMIN);

    // Act
    renderizar();

    // Assert
    expect(screen.getByText(/no hacen solicitudes/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Confirmar solicitud" })).not.toBeInTheDocument();
  });

  it("muestra los errores de validación y no registra el pedido", async () => {
    // Arrange
    guardarCarrito();
    iniciarSesionDePrueba(CLIENTE);
    renderizar();
    await userEvent.clear(screen.getByLabelText("Nombre"));

    // Act
    await confirmar();

    // Assert
    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(crearPedido).not.toHaveBeenCalled();
  });

  it("registra el pedido, vacía el carrito y lleva al comprobante", async () => {
    // Arrange
    guardarCarrito();
    iniciarSesionDePrueba(CLIENTE);
    const stockAntes = obtenerProducto("MC002").stock;
    renderizar();

    // Act
    await confirmar();

    // Assert
    expect(await screen.findByText("Destino FM-00001")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("ferreteria_carrito"))).toEqual([]);
    expect(obtenerProducto("MC002").stock).toBe(stockAntes - 2);
  });

  it("lleva a la pantalla de error y conserva el carrito si no hay stock (409)", async () => {
    // Arrange
    guardarCarrito();
    iniciarSesionDePrueba(CLIENTE);
    crearPedido.mockRejectedValueOnce(new Error("No hay stock suficiente para completar el pedido."));
    renderizar();

    // Act
    await confirmar();

    // Assert
    expect(await screen.findByText(/Destino error No hay stock suficiente/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("ferreteria_carrito"))).toEqual([
      { codigo: "MC002", cantidad: 2 },
    ]);
  });
});
