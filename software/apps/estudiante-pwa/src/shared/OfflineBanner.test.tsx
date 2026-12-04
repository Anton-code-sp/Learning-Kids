import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OfflineBanner } from "./OfflineBanner";

describe("OfflineBanner", () => {
  it("avisa cuando no hay conexión", () => {
    render(<OfflineBanner online={false} />);

    expect(screen.getByText("Sin conexión. Revisa tu internet.")).toBeInTheDocument();
  });

  it("no muestra nada cuando hay conexión", () => {
    render(<OfflineBanner online={true} />);

    expect(screen.queryByText("Sin conexión. Revisa tu internet.")).not.toBeInTheDocument();
  });
});
