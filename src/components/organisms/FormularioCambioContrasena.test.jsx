import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FormularioCambioContrasena from "./FormularioCambioContrasena";

async function llenar(actual, nueva, confirmacion) {
  if (actual) await userEvent.type(screen.getByLabelText("Contraseña actual"), actual);
  if (nueva) await userEvent.type(screen.getByLabelText("Contraseña nueva"), nueva);
  if (confirmacion) await userEvent.type(screen.getByLabelText("Repite la contraseña nueva"), confirmacion);
  await userEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));
}

describe("FormularioCambioContrasena", () => {
  it("exige la contraseña actual y una nueva segura", async () => {
    // Arrange
    const onCambiar = vi.fn();
    render(<FormularioCambioContrasena onCambiar={onCambiar} />);

    // Act
    await llenar("", "corta", "corta");

    // Assert
    expect(screen.getByText("Ingresa tu contraseña actual.")).toBeInTheDocument();
    expect(screen.getByText("La contraseña debe tener al menos 8 caracteres.")).toBeInTheDocument();
    expect(onCambiar).not.toHaveBeenCalled();
  });

  it("rechaza una confirmación distinta", async () => {
    // Arrange
    const onCambiar = vi.fn();
    render(<FormularioCambioContrasena onCambiar={onCambiar} />);

    // Act
    await llenar("Actual123!", "Nueva456!", "Otra456!");

    // Assert
    expect(screen.getByText("Las contraseñas no coinciden.")).toBeInTheDocument();
    expect(onCambiar).not.toHaveBeenCalled();
  });

  it("rechaza una contraseña nueva igual a la actual", async () => {
    // Arrange
    const onCambiar = vi.fn();
    render(<FormularioCambioContrasena onCambiar={onCambiar} />);

    // Act
    await llenar("Actual123!", "Actual123!", "Actual123!");

    // Assert
    expect(screen.getByText("La contraseña nueva debe ser distinta de la actual.")).toBeInTheDocument();
    expect(onCambiar).not.toHaveBeenCalled();
  });

  it("deshabilita el botón mientras se envía", () => {
    // Arrange + Act
    render(<FormularioCambioContrasena onCambiar={vi.fn()} enviando />);

    // Assert
    expect(screen.getByRole("button", { name: "Cambiando..." })).toBeDisabled();
  });
});
