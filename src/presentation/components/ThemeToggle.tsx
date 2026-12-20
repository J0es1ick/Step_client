import React, { useLayoutEffect, useState } from "react";
import { useStore } from "../state/StoreProvider";
import Icon from "./Icon";

type Theme = "light" | "dark";

export default function ThemeToggle() {
  const { preferences } = useStore();
  const [theme, setTheme] = useState(() =>
    preferences.read<Theme>(
      "theme-v1",
      "light",
      (value) => value === "light" || value === "dark",
    ),
  );
  const dark = theme === "dark";

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#101113" : "#fafaf9");
  }, [theme, dark]);

  const toggle = () => {
    const next = dark ? "light" : "dark";
    preferences.write("theme-v1", next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      className="icon-button theme-toggle"
      aria-label="Тёмная тема"
      aria-pressed={dark}
      title={dark ? "Включить светлую тему" : "Включить тёмную тему"}
      onClick={toggle}
    >
      <Icon name="moon" size={21} />
      <Icon name="sun" size={22} />
    </button>
  );
}
