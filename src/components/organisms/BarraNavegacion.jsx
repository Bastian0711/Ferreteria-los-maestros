import { Container, Navbar, Nav, NavDropdown } from "react-bootstrap";
import InsigniaCarrito from "../atoms/InsigniaCarrito";

function BarraNavegacion(props) {
  const usuario = props.usuario;
  // El menú cambia según el rol: el personal ve el panel; los clientes, sus solicitudes
  const esPersonal = usuario?.rol === "admin" || usuario?.rol === "vendedor";
  const esComprador = usuario?.rol === "cliente" || usuario?.rol === "contratista";

  function ir(evento, ruta) {
    evento.preventDefault();
    props.onNavegar(ruta);
  }

  function salir(evento) {
    evento.preventDefault();
    props.onCerrarSesion?.();
    props.onNavegar("/");
  }

  return (
    <Navbar bg="dark" data-bs-theme="dark" expand="lg" sticky="top">
      <Container>
        <Navbar.Brand href="/" onClick={(e) => ir(e, "/")}>
          Ferretería Los Maestros
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="ms-auto">
            <Nav.Link href="/" onClick={(e) => ir(e, "/")}>Inicio</Nav.Link>
            <Nav.Link href="/catalogo" onClick={(e) => ir(e, "/catalogo")}>Catálogo</Nav.Link>
            <Nav.Link href="/categorias" onClick={(e) => ir(e, "/categorias")}>Categorías</Nav.Link>
            <Nav.Link href="/ofertas" onClick={(e) => ir(e, "/ofertas")}>Ofertas</Nav.Link>
            <NavDropdown title="Nosotros" id="menu-nosotros">
              <NavDropdown.Item href="/nosotros" onClick={(e) => ir(e, "/nosotros")}>Quiénes somos</NavDropdown.Item>
              <NavDropdown.Item href="/blog" onClick={(e) => ir(e, "/blog")}>Blog</NavDropdown.Item>
              <NavDropdown.Item href="/cobertura" onClick={(e) => ir(e, "/cobertura")}>Zona de despacho</NavDropdown.Item>
            </NavDropdown>
            <Nav.Link href="/contacto" onClick={(e) => ir(e, "/contacto")}>Contáctanos</Nav.Link>
            <Nav.Link href="/carrito" onClick={(e) => ir(e, "/carrito")}>
              Carrito
              <InsigniaCarrito cantidad={props.cantidadCarrito} />
            </Nav.Link>

            {esPersonal && (
              <Nav.Link href="/admin" onClick={(e) => ir(e, "/admin")}>
                {usuario.rol === "admin" ? "Panel admin" : "Panel de ventas"}
              </Nav.Link>
            )}

            {usuario ? (
              <NavDropdown title={usuario.nombre || "Mi cuenta"} id="menu-cuenta" align="end">
                {esComprador && (
                  <NavDropdown.Item href="/mis-pedidos" onClick={(e) => ir(e, "/mis-pedidos")}>
                    Mis solicitudes
                  </NavDropdown.Item>
                )}
                <NavDropdown.Item href="/perfil" onClick={(e) => ir(e, "/perfil")}>Mi perfil</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item href="/" onClick={salir}>Cerrar sesión</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link href="/login" onClick={(e) => ir(e, "/login")}>Iniciar sesión</Nav.Link>
                <Nav.Link href="/registro" onClick={(e) => ir(e, "/registro")}>Registro</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default BarraNavegacion;
