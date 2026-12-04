import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, Button, EmptyState, Field, Input } from "../index";

describe("primitivas", () => {
  it("Button muestra el texto y se desactiva mientras carga", () => {
    render(<Button loading>Guardar</Button>);
    const button = screen.getByRole("button", { name: "Guardar" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("Field asocia etiqueta, error y aria-describedby", () => {
    render(
      <Field label="Usuario" htmlFor="username" error="Escribe tu usuario">
        <Input id="username" />
      </Field>,
    );

    const input = screen.getByLabelText("Usuario");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "username-error");
    expect(screen.getByText("Escribe tu usuario")).toHaveAttribute("id", "username-error");
  });

  it("Alert anuncia su contenido", () => {
    render(<Alert variant="danger">No pudimos cargar tus grupos.</Alert>);
    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos cargar tus grupos.");
  });

  it("EmptyState muestra título y acción", () => {
    render(<EmptyState title="Aún no tienes grupos" action={<button>Crear grupo</button>} />);
    expect(screen.getByText("Aún no tienes grupos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Crear grupo" })).toBeInTheDocument();
  });
});
