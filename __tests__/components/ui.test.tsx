import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

describe("Button", () => {
  it("defaults to type=button and applies the variant", () => {
    render(<Button variant="danger">Delete</Button>);
    const button = screen.getByRole("button");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.className).toContain("bg-red-600");
  });

  it("is disabled while loading", () => {
    render(<Button loading>Save</Button>);
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
  });
});

describe.each([
  ["Input", Input],
  ["Textarea", Textarea],
] as const)("%s", (_, Control) => {
  it("shows a red asterisk only when required", () => {
    const { rerender } = render(<Control label="Title" required />);
    expect(screen.getByText("*").className).toContain("text-red-500");
    rerender(<Control label="Title" />);
    expect(screen.queryByText("*")).toBeNull();
  });

  it("shows 'is required' under the field when left empty", () => {
    render(<Control label="Title" required />);
    const field = screen.getByLabelText(/Title/);
    fireEvent.blur(field);
    const msg = screen.getByText("Title is required");
    expect(field.getAttribute("aria-describedby")).toBe(msg.id);
    expect(field.getAttribute("aria-invalid")).toBe("true");

    fireEvent.change(field, { target: { value: "Dune" } });
    fireEvent.blur(field);
    expect(screen.queryByText("Title is required")).toBeNull();
  });

  it("shows the message on form submit with an empty required field", () => {
    render(
      <form>
        <Control label="Title" required />
      </form>,
    );
    fireEvent.invalid(screen.getByLabelText(/Title/));
    expect(screen.getByText("Title is required")).toBeTruthy();
  });

  it("prefers an explicit error prop", () => {
    render(<Control label="Title" error="Title already taken" />);
    expect(screen.getByText("Title already taken")).toBeTruthy();
  });
});

describe("Field validation messages", () => {
  it("shows the browser's message for non-empty invalid values instead of 'is required'", () => {
    render(<Input label="Email" type="email" required />);
    const field = screen.getByLabelText(/Email/) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "not-an-email" } });
    fireEvent.invalid(field);
    expect(screen.queryByText("Email is required")).toBeNull();
    expect(field.getAttribute("aria-invalid")).toBe("true");
  });
});

describe("Select", () => {
  const renderSelect = () =>
    render(
      <form>
        <Select label="State" required defaultValue="">
          <option value="" disabled>
            Select state
          </option>
          <option value="Lagos">Lagos</option>
        </Select>
      </form>,
    );

  it("shows 'is required' when submitted empty, and clears once chosen", () => {
    renderSelect();
    const select = screen.getByLabelText(/State/);
    fireEvent.invalid(select);
    expect(screen.getByText("State is required")).toBeTruthy();

    fireEvent.change(select, { target: { value: "Lagos" } });
    fireEvent.blur(select);
    expect(screen.queryByText("State is required")).toBeNull();
  });
});

describe("Button outline variant", () => {
  it("applies the outline styles", () => {
    render(<Button variant="outline">Google</Button>);
    expect(screen.getByRole("button").className).toContain("bg-white");
  });
});
