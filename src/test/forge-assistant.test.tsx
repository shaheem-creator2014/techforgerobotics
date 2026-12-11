import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ForgeAssistant } from "@/components/Widgets";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
});

it("does not treat an instrumented scroll result as effect cleanup", () => {
  vi.useFakeTimers();
  // Preview instrumentation can return null instead of the native void result.
  const scroll = vi.fn(() => null);
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: scroll,
  });
  const { unmount } = render(<ForgeAssistant onOrder={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Open Forge Assistant" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Message" }), {
    target: { value: "Hello" },
  });
  fireEvent.click(screen.getByRole("button", { name: /^Send$/ }));
  expect(scroll).toHaveBeenCalledWith({ behavior: "smooth" });
  expect(() => unmount()).not.toThrow();
});