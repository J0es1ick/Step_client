import React, { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import Modal from "./Modal";

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("closing keeps the dialog modal until its exit completes, then restores focus", () => {
  jest.useFakeTimers();
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Open cart</button>
        {open && (
          <Modal title="Cart" onClose={() => setOpen(false)}>
            Items
          </Modal>
        )}
      </>
    );
  }
  render(<Example />);
  const trigger = screen.getByRole("button", { name: "Open cart" });
  trigger.focus();
  fireEvent.click(trigger);
  expect(document.body.style.overflow).toBe("hidden");
  fireEvent(
    screen.getByRole("dialog"),
    new Event("cancel", { cancelable: true }),
  );
  expect(screen.getByRole("dialog")).toHaveClass("is-closing");
  act(() => jest.advanceTimersByTime(220));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.body.style.overflow).not.toBe("hidden");
  expect(trigger).toHaveFocus();
});

test("navigation unmount cancels a pending close callback", () => {
  jest.useFakeTimers();
  const close = jest.fn();
  const { unmount } = render(
    <Modal title="Cart" onClose={close}>
      Items
    </Modal>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Закрыть" }));
  unmount();
  act(() => jest.runAllTimers());
  expect(close).not.toHaveBeenCalled();
});

test("reduced motion closes immediately", () => {
  const original = window.matchMedia;
  window.matchMedia = jest.fn(() => ({
    matches: true,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  })) as unknown as typeof window.matchMedia;
  try {
    const close = jest.fn();
    render(
      <Modal title="Cart" onClose={close}>
        Items
      </Modal>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Закрыть" }));
    expect(close).toHaveBeenCalledTimes(1);
  } finally {
    window.matchMedia = original;
  }
});
