# Ferretería Los Maestros – Frontend

## Integrantes
- Bastián Araneda (ba.aranedaa@duocuc.cl)
- Misael Concha (mis.concha@duocuc.cl)

**Backend:** https://github.com/MisaelCtrlv/backendfs_dos

## Descripción del caso
Tienda en línea de una ferretería de La Serena que atiende a clientes particulares y a contratistas.
La aplicación permite crear una cuenta o iniciar sesión, explorar el catálogo de 85 productos,
agregarlos a una solicitud (carrito), confirmar el pedido y seguir su estado. Los contratistas tienen
cuenta corriente: no pagan al momento y su pedido queda como "Pago pendiente a fin de mes".
El administrador gestiona el catálogo y los usuarios; el vendedor avanza el estado de los pedidos.

## Arquitectura
Arquitectura **cliente-servidor**. Este frontend (React) es el cliente y consume directamente dos
**servicios REST separados por dominio** del backend en Spring Boot:

| Servicio | URL base | Qué usa el frontend |
| --- | --- | --- |
| ms-usuarios | `VITE_API_USUARIOS` (`http://100.56.42.152:8081/api/v1`) | registro, login, `/auth/me`, CRUD de usuarios y roles |
| ms-catalogo | `VITE_API_CATALOGO` (`http://100.56.42.152:8082/api/v1`) | categorías, productos, pedidos y saldo |

Los datos viven en una base PostgreSQL en Amazon RDS. El frontend nunca toca la base: solo llama a la API.

## Integración con el backend
- **Axios** (`src/services/api.js`): un cliente por servicio. Un interceptor agrega `Authorization: Bearer <token>`
  a cada petición y, si el backend responde 401, avisa que la sesión expiró.
- **Servicios** (`authService`, `productosService`, `pedidosService`, `usuariosService`): las pantallas nunca llaman a Axios
  directamente. Los servicios adaptan las respuestas de la API a la forma que usan los componentes y traducen
  los errores `{ mensaje, detalles }` a un texto para mostrar.
- **Sesión** (`src/services/sesion.js` y `AuthContext`): el token JWT y el usuario se guardan en `sessionStorage`
  (sobreviven a recargar la página y se borran al cerrar la pestaña).

### Ciclo de vida de la sesión
1. **Inicio de sesión:** `POST /auth/login` entrega el token; se guarda junto al usuario.
2. **Recarga (F5): revalidación con el backend.** Si hay una sesión guardada y su token no venció, el
   `AuthContext` llama a `GET /auth/me` antes de mostrar las pantallas protegidas (se ve "Verificando tu sesión…"):
   - 200 con el mismo rol: la sesión sigue y se actualizan los datos del usuario.
   - 200 con otro rol (el admin lo cambió): se cierra la sesión y se pide entrar de nuevo.
   - 401 (token inválido o cuenta desactivada): se cierra la sesión y el login muestra el motivo.
   - Sin conexión: se conserva la sesión; si el token no sirve, la siguiente petición recibe 401.
3. **Vencimiento:** un temporizador cierra la sesión justo cuando vence el token (2 horas). No hay renovación automática: al vencer, se vuelve a iniciar sesión.
4. **401 en cualquier petición:** el interceptor de Axios avisa y la sesión se cierra.
5. **Cerrar sesión:** borra la sesión guardada.

## Rutas y permisos

| Ruta | Acceso |
| --- | --- |
| `/`, `/catalogo`, `/ofertas`, `/categorias`, `/categoria/:id`, `/producto/:codigo`, `/carrito`, `/contacto`, `/nosotros`, `/blog`, `/blog/:slug`, `/cobertura`, `/login`, `/registro` | Públicas |
| `/perfil` | Con sesión (cualquier rol; edita solo sus propios datos) |
| `/checkout`, `/pedido/:numero` | Con sesión (cliente o contratista para confirmar) |
| `/mis-pedidos` | cliente y contratista |
| `/admin` | admin y vendedor |
| `/admin/productos`, `/admin/usuarios` | admin |

`RutaProtegida` redirige al login sin sesión y al inicio si el rol no corresponde. El menú también cambia
según el rol, pero la seguridad real la aplica el backend en cada petición (401 / 403).

## Estructura del proyecto
```
src/
├── components/
│   ├── atoms/        Boton, CampoTexto, Selector, Precio, ImagenProducto...
│   ├── molecules/    CampoFormulario, TarjetaProducto, FilaItemCarrito...
│   ├── organisms/    FormularioLogin, GrillaProductos, MapaCobertura, TablaUsuariosAdmin, ResumenPedido...
│   └── templates/    PlantillaPublica, PlantillaAdmin
├── pages/            una página por ruta (Inicio, Catalogo, Checkout, MisPedidos, Perfil, Blog, AdminUsuarios...)
├── context/          estado compartido: Auth (sesión), Catalogo y Carrito
├── services/         api (Axios), sesion, authService, productosService, pedidosService, usuariosService
├── routes/           RutaProtegida (acceso según sesión y rol)
├── hooks/            useTituloPagina
├── utils/            funciones puras: precios, filtros, carrito, validaciones, cobertura, estados del pedido
├── data/ y test/     contenido del blog y datos simulados usados por las pruebas
```

Las dependencias van en una sola dirección: páginas → contexto → servicios → API. Los componentes solo reciben props.

## Mapa y zona de despacho
`/cobertura` y `/contacto` muestran un mapa interactivo (Leaflet + OpenStreetMap) con la ferretería en La Serena y
el círculo de despacho (10 km). El cliente marca su dirección de obra con un clic o con la ubicación del teléfono y
la aplicación indica si está dentro del rango (`src/utils/cobertura.js`). El checkout enlaza a esta vista.

## Tecnologías
React 19 + Vite · React Router · React Bootstrap · Axios · Leaflet (react-leaflet) · Vitest + Testing Library.

## Cómo ejecutar
```bash
npm install
cp .env.example .env.local   # URLs de los dos servicios del backend
npm run dev                  # http://localhost:5173 (o la IP pública de la EC2 en el puerto 5173)
```

Otros comandos:
```bash
npm run test:run   # todas las pruebas
npm run test:cov   # pruebas + cobertura
npm run lint       # revisión de código
npm run build      # versión de producción
```

## Cuentas de prueba
Hay una cuenta por rol (`admin@maestros.cl`, `vendedor@maestros.cl`, `contratista@maestros.cl` y
`cliente@maestros.cl`). Sus contraseñas **no se publican en el repositorio**: se definen en el `.env` del backend y
se entregan al docente por un canal privado. Cualquier persona puede crear una cuenta en `/registro`; siempre se crea como cliente.

## Pruebas
Cada archivo de código tiene su archivo de prueba al lado (Vitest + Testing Library), con la estructura
suite → caso → aserción y el patrón AAA (Arrange, Act, Assert). En las pruebas la API se reemplaza por mocks:
no se llama a un servidor real. Los servicios reales se prueban con Axios simulado (`vi.mock("./api")`).

La integración real con el backend se revisa con Swagger (`http://100.56.42.152:8081/swagger-ui.html` y
`http://100.56.42.152:8082/swagger-ui.html`) y recorriendo los flujos desde la interfaz. Los resultados y la cobertura
se registran en el documento de cobertura del testing.

## Documentación y video del EFT
- **Documentación del proyecto:** https://drive.google.com/drive/folders/12d1VxsNbwjdU00CnV5YNr6qBEvqrS7UX
- **Video de presentación EFT:** 