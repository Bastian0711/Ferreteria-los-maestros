import { BrowserRouter, Routes, Route } from "react-router-dom";
import Inicio from "./pages/Inicio";
import Login from "./pages/Login";
import Contacto from "./pages/Contacto";
import NoEncontrado from "./pages/NoEncontrado";
import Catalogo from "./pages/Catalogo";
import DetalleProducto from "./pages/DetalleProducto";
import Carrito from "./pages/Carrito";
import Checkout from "./pages/Checkout";
import ResultadoPedido from "./pages/ResultadoPedido";
import AdminProductos from "./pages/AdminProductos";
import RutaProtegida from "./routes/RutaProtegida";
import Registro from "./pages/Registro";
import AdminDashboard from "./pages/AdminDashboard";
import Ofertas from "./pages/Ofertas";
import Categorias from "./pages/Categorias";
import Categoria from "./pages/Categoria";
import MisPedidos from "./pages/MisPedidos";
import AdminUsuarios from "./pages/AdminUsuarios";
import Nosotros from "./pages/Nosotros";
import Blog from "./pages/Blog";
import EntradaBlog from "./pages/EntradaBlog";
import Cobertura from "./pages/Cobertura";
import Perfil from "./pages/Perfil";
import AdminCategorias from "./pages/AdminCategorias";
import AdminReportes from "./pages/AdminReportes";
import AdminHistorialCliente from "./pages/AdminHistorialCliente";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<EntradaBlog />} />
        <Route path="/cobertura" element={<Cobertura />} />
        <Route path="/perfil" element={<RutaProtegida><Perfil /></RutaProtegida>} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/ofertas" element={<Ofertas />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/categoria/:id" element={<Categoria />} />
        <Route path="/producto/:codigo" element={<DetalleProducto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/pedido/:numero" element={<ResultadoPedido />} />
        <Route path="/admin/productos" element={<RutaProtegida rolRequerido="admin"><AdminProductos /></RutaProtegida>} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/admin" element={<RutaProtegida rolRequerido={["admin", "vendedor"]}><AdminDashboard /></RutaProtegida>} />
        <Route path="/admin/usuarios" element={<RutaProtegida rolRequerido="admin"><AdminUsuarios /></RutaProtegida>} />
        <Route path="/admin/categorias" element={<RutaProtegida rolRequerido="admin"><AdminCategorias /></RutaProtegida>} />
        <Route path="/admin/reportes" element={<RutaProtegida rolRequerido={["admin", "vendedor"]}><AdminReportes /></RutaProtegida>} />
        <Route path="/admin/clientes/:id" element={<RutaProtegida rolRequerido={["admin", "vendedor"]}><AdminHistorialCliente /></RutaProtegida>} />
        <Route path="/mis-pedidos" element={<RutaProtegida rolRequerido={["cliente", "contratista"]}><MisPedidos /></RutaProtegida>} />
        <Route path="*" element={<NoEncontrado />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;