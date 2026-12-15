import { createContext, useContext, useEffect, useState } from "react";
import { autenticar, registrarUsuario, verificarSesion } from "../services/authService";
import { borrarSesion, guardarSesion, leerSesion, vencimientoToken } from "../services/sesion";
import { EVENTO_SESION_EXPIRADA } from "../services/api";

const AuthContext = createContext({
  usuario: null,
  token: null,
  esAdmin: false,
  verificando: false,
  motivoCierre: "",
  iniciarSesion: async () => null,
  registrar: async () => null,
  actualizarDatosUsuario: () => {},
  cerrarSesion: () => {},
});

// Mayor espera que acepta setTimeout (unos 24 días)
const ESPERA_MAXIMA = 2147483647;

// eslint-disable-next-line react/only-export-components
export const MOTIVOS_CIERRE = {
  expirada: "Tu sesión expiró. Inicia sesión nuevamente.",
  invalida: "Tu sesión ya no es válida. Inicia sesión nuevamente.",
  permisos: "Tus permisos cambiaron. Inicia sesión nuevamente para continuar.",
};

export function AuthProvider(props) {
  const [sesion, setSesion] = useState(leerSesion);
  // Si al cargar la página hay una sesión guardada, primero se confirma con el backend
  const [verificando, setVerificando] = useState(() => sesion !== null);
  const [motivoCierre, setMotivoCierre] = useState("");

  function cerrarSesion() {
    borrarSesion();
    setSesion(null);
    setMotivoCierre("");
  }

  // Cierre que no pidió el usuario: se guarda el motivo para mostrarlo en el login
  function cerrarPorMotivo(motivo) {
    borrarSesion();
    setSesion(null);
    setMotivoCierre(motivo);
  }

  // Revalidación al recargar: GET /auth/me con el token guardado.
  // - 200 con el mismo rol: la sesión sigue y se actualizan los datos del usuario.
  // - 200 con otro rol (el admin lo cambió): se cierra, porque el token trae el rol antiguo.
  // - 401/403 (token inválido o cuenta desactivada): se cierra.
  // - Sin conexión: se mantiene; si el token no sirve, la próxima petición recibirá 401.
  useEffect(() => {
    const guardada = leerSesion();
    if (!guardada) return undefined;
    let vigente = true;
    verificarSesion()
      .then((usuario) => {
        if (!vigente) return;
        if (!usuario) {
          cerrarPorMotivo(MOTIVOS_CIERRE.invalida);
          return;
        }
        // Mientras se esperaba la respuesta, la sesión pudo cerrarse o cambiar: no se restaura
        const actual = leerSesion();
        if (!actual || actual.token !== guardada.token) return;
        if (usuario.rol !== guardada.usuario.rol) {
          cerrarPorMotivo(MOTIVOS_CIERRE.permisos);
          return;
        }
        const actualizada = { token: guardada.token, usuario };
        guardarSesion(actualizada);
        setSesion(actualizada);
      })
      .catch(() => {
        // El backend no respondió: se conserva la sesión guardada
      })
      .finally(() => {
        if (vigente) setVerificando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  // El cliente Axios avisa cuando el backend responde 401 con un token: se cierra la sesión
  useEffect(() => {
    function alExpirar() {
      cerrarPorMotivo(MOTIVOS_CIERRE.expirada);
    }
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, []);

  // Cierra la sesión en el momento exacto en que vence el token
  useEffect(() => {
    if (!sesion) return undefined;
    const vencimiento = vencimientoToken(sesion.token);
    if (vencimiento === null) return undefined;
    const espera = Math.min(Math.max(vencimiento - Date.now(), 0), ESPERA_MAXIMA);
    const temporizador = setTimeout(() => cerrarPorMotivo(MOTIVOS_CIERRE.expirada), espera);
    return () => clearTimeout(temporizador);
  }, [sesion]);

  // Devuelve el usuario si las credenciales son correctas, o null si no
  async function iniciarSesion(correo, contrasena) {
    const nueva = await autenticar(correo, contrasena);
    if (!nueva) return null;
    guardarSesion(nueva);
    setSesion(nueva);
    setMotivoCierre("");
    setVerificando(false);
    return nueva.usuario;
  }

  // Crea la cuenta en el backend y deja la sesión iniciada
  async function registrar(datos) {
    const nueva = await registrarUsuario(datos);
    guardarSesion(nueva);
    setSesion(nueva);
    setMotivoCierre("");
    setVerificando(false);
    return nueva.usuario;
  }

  // Después de editar el perfil: guarda los datos nuevos en la sesión (el token no cambia)
  function actualizarDatosUsuario(datos) {
    const actual = leerSesion();
    if (!actual) return;
    const actualizada = { token: actual.token, usuario: { ...actual.usuario, ...datos, rol: actual.usuario.rol } };
    guardarSesion(actualizada);
    setSesion(actualizada);
  }

  const usuario = sesion ? sesion.usuario : null;

  const valor = {
    usuario,
    token: sesion ? sesion.token : null,
    esAdmin: Boolean(usuario && usuario.rol === "admin"),
    verificando,
    motivoCierre,
    iniciarSesion,
    registrar,
    actualizarDatosUsuario,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{props.children}</AuthContext.Provider>;
}

// eslint-disable-next-line react/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
