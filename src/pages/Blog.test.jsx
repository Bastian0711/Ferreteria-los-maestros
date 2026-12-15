import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Blog from "./Blog";
import EntradaBlog from "./EntradaBlog";
import { renderizarPagina } from "../test/renderizarConProveedores";
import { ENTRADAS_BLOG } from "../data/blog";

describe("Blog", () => {
  it("lista todas las entradas y fija el título", () => {
    // Arrange + Act
    renderizarPagina(<Blog />, { ruta: "/blog" });

    // Assert
    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(ENTRADAS_BLOG.length);
    expect(document.title).toBe("Blog | Ferretería Los Maestros");
  });

  it("abre el detalle de una entrada", async () => {
    // Arrange
    const primera = ENTRADAS_BLOG[0];
    renderizarPagina(<Blog />, {
      ruta: "/blog",
      extras: [{ path: "/blog/:slug", element: <EntradaBlog /> }],
    });

    // Act
    await userEvent.click(screen.getByRole("link", { name: `Leer: ${primera.titulo}` }));

    // Assert
    expect(screen.getByRole("heading", { level: 1, name: primera.titulo })).toBeInTheDocument();
    expect(screen.getByText(primera.parrafos[0])).toBeInTheDocument();
  });
});

describe("EntradaBlog", () => {
  it("muestra un aviso si la entrada no existe y permite volver", async () => {
    // Arrange
    renderizarPagina(<EntradaBlog />, {
      ruta: "/blog/no-existe",
      patron: "/blog/:slug",
      extras: [{ path: "/blog", element: <p>Listado del blog</p> }],
    });
    expect(screen.getByRole("heading", { name: "Entrada no encontrada" })).toBeInTheDocument();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Volver al blog" }));

    // Assert
    expect(screen.getByText("Listado del blog")).toBeInTheDocument();
  });
});
