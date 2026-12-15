import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FormularioPerfil from "./FormularioPerfil";

describe("FormularioPerfil", () => {
  it("valida apellidos y largo de la dirección", async () => {
    // Arrange
    const onGuardar = vi.fn();
    render(<FormularioPerfil usuario={{ nombre: "Ana", apellidos: "", correo: "a@b.cl", rol: "cliente" }} onGuardar={onGuardar} />);
    await userEvent.type(screen.getByLabelText("Dirección"), "x".repeat(151));

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    // Assert
    expect(screen.getByText("Los apellidos deben tener al menos 2 caracteres.")).toBeInTheDocument();
    expect(screen.getByText("La dirección admite hasta 150 caracteres.")).toBeInTheDocument();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it("funciona sin usuario y muestra el estado de guardado", () => {
    // Arrange + Act
    render(<FormularioPerfil onGuardar={vi.fn()} guardando />);

    // Assert
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Guardando..." })).toBeDisabled();
  });
});
