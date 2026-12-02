import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { test, vi, beforeEach, expect } from "vitest";
import RegisterForm from "../components/RegisterForm";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  localStorage.clear();
});

test("pokazuje błąd imienia po blur", async () => {
  const user = userEvent.setup();
  render(<RegisterForm onSuccess={() => {}} onSwitchToLogin={() => {}} />);
  await user.click(screen.getByLabelText("Imię"));
  await user.tab(); // opuszczenie pola = blur
  expect(screen.getByText("Imię jest wymagane")).toBeInTheDocument();
});

test("sukces wywołuje onSuccess", async () => {
  fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      token: "test-token",
      user: { id: 1, email: "test@example.com" },
    }),
  });
  const onSuccess = vi.fn();
  render(<RegisterForm onSuccess={onSuccess} onSwitchToLogin={() => {}} />);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Imię"), "Test User");
  await user.type(screen.getByLabelText("Email"), "test@example.com");
  await user.type(screen.getByLabelText("Hasło"), "password123");
  await user.type(screen.getByLabelText("Potwierdź hasło"), "password123");
  await user.click(screen.getByRole("button", { name: "Zarejestruj się" }));
  await waitFor(() => expect(onSuccess).toHaveBeenCalled());
});
