import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { AuthProvider, MOTIVOS_CIERRE, useAuth } from "./AuthContext";
import { autenticar, verificarSesion } from "../services/authService";
import { CLAVE_SESION } from "../services/sesion";
import { EVENTO_SESION_EXPIRADA } from "../services/api";
import { crearTokenDePrueba, iniciarSesionDePrueba } from "../test/sesionDePrueba";

vi.mock("../services/authService", () => ({ autenticar: vi.fn(), registrarUsuario: vi.fn(), verificarSesion: vi.fn() }));

const ADMIN = { id: 1, nombre: "Administrador", correo: "admin@maestros.cl", rol: "admin" };
const CLIENTE = { id: 4, nombre: "Camila", correo: "cliente@maestros.cl", rol: "cliente" };

function Panel() {
  const { usuario, esAdmin, verificando, motivoCierre, iniciarSesion, cerrarSesion } = useAuth();

  return (
    <div>
      <p data-testid="correo">{usuario ? usuario.correo : "sin sesión"}</p>
      <p data-testid="admin">{String(esAdmin)}</p>
      <p data-testid="nombre">{usuario ? usuario.nombre : ""}</p>
      <p data-testid="verificando">{String(verificando)}</p>
      <p data-testid="motivo">{motivoCierre}</p>
      <button onClick={() => iniciarSesion("alguien@maestros.cl", "Clave123!")}>Entrar</button>
      <button onClick={cerrarSesion}>Salir</button>
    </div>
  );
}

function renderizar() {
  return render(
    <AuthProvider>
      <Panel />
    </AuthProvider>
  );
}

describe("AuthContext", () => {
  beforeEach(() => {
    autenticar.mockReset();
    // Por defecto el backend confirma la sesión guardada (GET /auth/me responde 200)
    verificarSesion.mockReset();
    verificarSesion.mockImplementation(async () => {
      const guardada = JSON.parse(sessionStorage.getItem(CLAVE_SESION));
      return guardada.usuario;
    });
  });

  it("empieza sin sesión", () => {
    // Arrange + Act
    renderizar();

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("sin sesión");
    expect(screen.getByTestId("admin").textContent).toBe("false");
  });

  it("inicia sesión cuando las credenciales son válidas", async () => {
    // Arrange
    autenticar.mockResolvedValue({ token: crearTokenDePrueba(), usuario: ADMIN });
    renderizar();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    // Assert
    expect(autenticar).toHaveBeenCalledWith("alguien@maestros.cl", "Clave123!");
    expect(await screen.findByText("admin@maestros.cl")).toBeInTheDocument();
  });

  it("no inicia sesión cuando las credenciales son inválidas", async () => {
    // Arrange
    autenticar.mockResolvedValue(null);
    renderizar();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("sin sesión");
  });

  it("esAdmin es verdadero para el administrador", async () => {
    // Arrange
    autenticar.mockResolvedValue({ token: crearTokenDePrueba(), usuario: ADMIN });
    renderizar();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    // Assert
    expect(await screen.findByText("true")).toBeInTheDocument();
  });

  it("esAdmin es falso para un cliente", () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar();

    // Assert
    expect(screen.getByTestId("admin").textContent).toBe("false");
  });

  it("guarda el token y el usuario en sessionStorage al iniciar sesión", async () => {
    // Arrange
    const token = crearTokenDePrueba();
    autenticar.mockResolvedValue({ token, usuario: CLIENTE });
    renderizar();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await screen.findByText("cliente@maestros.cl");

    // Assert
    const guardada = JSON.parse(sessionStorage.getItem(CLAVE_SESION));
    expect(guardada.token).toBe(token);
    expect(guardada.usuario.correo).toBe("cliente@maestros.cl");
  });

  it("cierra la sesión y borra lo guardado", async () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE);
    renderizar();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Salir" }));

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("sin sesión");
    expect(sessionStorage.getItem(CLAVE_SESION)).toBeNull();
  });

  it("recupera la sesión guardada al recargar la página", () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE);

    // Act
    renderizar();

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("cliente@maestros.cl");
  });

  it("descarta una sesión guardada con el token vencido", () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE, -10);

    // Act
    renderizar();

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("sin sesión");
  });

  it("ignora una sesión guardada con datos corruptos", () => {
    // Arrange
    sessionStorage.setItem(CLAVE_SESION, "{esto no es json");

    // Act
    renderizar();

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("sin sesión");
  });

  it("cierra la sesión cuando el backend avisa que el token ya no sirve (401)", () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE);
    renderizar();

    // Act
    act(() => {
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    });

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("sin sesión");
    expect(sessionStorage.getItem(CLAVE_SESION)).toBeNull();
    expect(screen.getByTestId("motivo").textContent).toBe(MOTIVOS_CIERRE.expirada);
  });

  it("cierra la sesión sola cuando vence el token", () => {
    // Arrange
    vi.useFakeTimers();
    iniciarSesionDePrueba(CLIENTE, 2);
    renderizar();
    expect(screen.getByTestId("correo").textContent).toBe("cliente@maestros.cl");

    // Act
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("sin sesión");
    vi.useRealTimers();
  });

  describe("revalidación con el backend al recargar", () => {
    it("no consulta al backend si no hay sesión guardada", () => {
      // Arrange + Act
      renderizar();

      // Assert
      expect(verificarSesion).not.toHaveBeenCalled();
      expect(screen.getByTestId("verificando").textContent).toBe("false");
    });

    it("confirma la sesión con GET /auth/me y actualiza los datos del usuario", async () => {
      // Arrange
      iniciarSesionDePrueba(CLIENTE);
      verificarSesion.mockResolvedValue({ ...CLIENTE, nombre: "Camila Andrea" });

      // Act
      renderizar();

      // Assert
      expect(screen.getByTestId("verificando").textContent).toBe("true");
      expect(await screen.findByText("Camila Andrea")).toBeInTheDocument();
      expect(verificarSesion).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId("verificando").textContent).toBe("false");
      expect(JSON.parse(sessionStorage.getItem(CLAVE_SESION)).usuario.nombre).toBe("Camila Andrea");
    });

    it("cierra la sesión si el backend la rechaza (token inválido o cuenta desactivada)", async () => {
      // Arrange
      iniciarSesionDePrueba(CLIENTE);
      verificarSesion.mockResolvedValue(null);

      // Act
      renderizar();

      // Assert
      await waitFor(() => expect(screen.getByTestId("correo").textContent).toBe("sin sesión"));
      expect(screen.getByTestId("motivo").textContent).toBe(MOTIVOS_CIERRE.invalida);
      expect(sessionStorage.getItem(CLAVE_SESION)).toBeNull();
    });

    it("cierra la sesión si el administrador le cambió el rol", async () => {
      // Arrange
      iniciarSesionDePrueba(CLIENTE);
      verificarSesion.mockResolvedValue({ ...CLIENTE, rol: "vendedor" });

      // Act
      renderizar();

      // Assert
      await waitFor(() => expect(screen.getByTestId("correo").textContent).toBe("sin sesión"));
      expect(screen.getByTestId("motivo").textContent).toBe(MOTIVOS_CIERRE.permisos);
    });

    it("mantiene la sesión si el backend no responde", async () => {
      // Arrange
      iniciarSesionDePrueba(CLIENTE);
      verificarSesion.mockRejectedValue(new Error("No pudimos conectar con el servidor."));

      // Act
      renderizar();

      // Assert
      await waitFor(() => expect(screen.getByTestId("verificando").textContent).toBe("false"));
      expect(screen.getByTestId("correo").textContent).toBe("cliente@maestros.cl");
    });

    it("un cierre manual no deja mensaje de motivo", async () => {
      // Arrange
      iniciarSesionDePrueba(CLIENTE);
      renderizar();
      await waitFor(() => expect(screen.getByTestId("verificando").textContent).toBe("false"));

      // Act
      await userEvent.click(screen.getByRole("button", { name: "Salir" }));

      // Assert
      expect(screen.getByTestId("motivo").textContent).toBe("");
    });
  });

  it("useAuth funciona sin provider y entrega una sesión vacía", () => {
    // Arrange + Act
    render(<Panel />);

    // Assert
    expect(screen.getByTestId("correo").textContent).toBe("sin sesión");
  });

  it("actualiza los datos del usuario en la sesión sin cambiar el rol ni el token", async () => {
    // Arrange
    iniciarSesionDePrueba(CLIENTE);
    const tokenAntes = JSON.parse(sessionStorage.getItem(CLAVE_SESION)).token;
    function Editor() {
      const { usuario, actualizarDatosUsuario } = useAuth();
      return (
        <div>
          <p data-testid="nombre-editor">{usuario ? usuario.nombre : ""}</p>
          <button onClick={() => actualizarDatosUsuario({ nombre: "Camila Andrea", rol: "admin" })}>Editar</button>
        </div>
      );
    }
    render(<AuthProvider><Editor /></AuthProvider>);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Editar" }));

    // Assert
    expect(screen.getByTestId("nombre-editor")).toHaveTextContent("Camila Andrea");
    const guardada = JSON.parse(sessionStorage.getItem(CLAVE_SESION));
    expect(guardada.usuario.rol).toBe("cliente");
    expect(guardada.token).toBe(tokenAntes);
  });

  it("actualizarDatosUsuario no hace nada sin sesión", async () => {
    // Arrange
    function Editor() {
      const { usuario, actualizarDatosUsuario } = useAuth();
      return <button onClick={() => actualizarDatosUsuario({ nombre: "X" })}>{usuario ? "con" : "sin"}</button>;
    }
    render(<AuthProvider><Editor /></AuthProvider>);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "sin" }));

    // Assert
    expect(sessionStorage.getItem(CLAVE_SESION)).toBeNull();
  });
});
