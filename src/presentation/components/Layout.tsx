import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../state/StoreProvider";
import Icon from "./Icon";
import { useReducedMotion } from "../hooks/useOrbitSpring";
import { Wordmark } from "./ShowroomArt";
import StoreSearch from "./StoreSearch";
import ThemeToggle from "./ThemeToggle";

export function Header() {
  const { shop, user, favorites, cart, setCartOpen, setAuthOpen } = useStore();
  const [panel, setPanel] = useState<"search" | "menu" | null>(null);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const query = new URLSearchParams(search);
  const current =
    pathname !== "/catalog"
      ? ""
      : query.has("sale")
        ? "sale"
        : query.get("gender") || "all";
  useEffect(() => setPanel(null), [pathname, search]);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <header className={`site-header ${pathname === "/" ? "header-home" : ""}`}>
      <div className="container header-main">
        <button
          className="icon-button mobile-menu"
          aria-label="Меню"
          aria-expanded={panel === "menu"}
          aria-haspopup="dialog"
          onClick={() => setPanel("menu")}
        >
          <Icon name="menu" />
        </button>
        <Link to="/" className="logo" aria-label="STEP — на главную">
          <Wordmark />
        </Link>
        <nav className="desktop-nav" aria-label="Основная навигация">
          {[
            ["all", "/catalog", "Каталог"],
            ["women", "/catalog?gender=women", "Женщинам"],
            ["men", "/catalog?gender=men", "Мужчинам"],
            ["sale", "/catalog?sale=1", "Скидки"],
          ].map(([id, to, label]) => (
            <Link
              key={id}
              to={to}
              aria-current={current === id ? "page" : undefined}
              className={id === "sale" ? "nav-sale" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        {shop.preview && (
          <button
            className="demo-trigger"
            aria-haspopup="dialog"
            onClick={() => setAuthOpen(true)}
            title="Выбрать роль или сбросить демо"
          >
            Демо
          </button>
        )}
        <div className="header-actions">
          {user?.role === "admin" && (
            <Link className="header-admin" to="/admin">
              Админка
            </Link>
          )}
          <ThemeToggle />
          <button
            className="icon-button"
            aria-label="Поиск"
            aria-expanded={panel === "search"}
            aria-haspopup="dialog"
            onClick={() => setPanel("search")}
          >
            <Icon name="search" size={23} />
          </button>
          <Link
            className="icon-button header-favorite"
            to="/favorites"
            aria-label={`Избранное, ${favorites.length}`}
          >
            <Icon name="heart" size={22} />
            {favorites.length > 0 && (
              <span key={favorites.length} className="count small-count">
                {favorites.length}
              </span>
            )}
          </Link>
          <button
            className={`icon-button ${user ? "signed-in" : ""}`}
            aria-label="Личный кабинет"
            onClick={() => (user ? navigate("/account") : setAuthOpen(true))}
          >
            <Icon name="user" size={22} />
          </button>
          <button
            className="bag-button"
            onClick={() => setCartOpen(true)}
            aria-label={`Корзина, ${count} товаров`}
          >
            <Icon name="bag" size={19} />
            <span className="bag-label">Корзина</span>
            <span key={count} className="count bag-count">
              {count}
            </span>
          </button>
        </div>
      </div>
      {panel && (
        <StoreSearch menu={panel === "menu"} close={() => setPanel(null)} />
      )}
    </header>
  );
}

export function Footer() {
  const reduced = useReducedMotion();
  return (
    <footer className="shop-footer">
      <div className="container">
        <div className="footer-directory">
          <span className="eyebrow">Покупателям</span>
          <nav aria-label="Навигация в футере">
            {[
              ["/catalog", "Каталог"],
              ["/info/delivery", "Доставка и оплата"],
              ["/info/returns", "Возврат"],
              ["/info/sizes", "Размеры"],
              ["/info/about", "О магазине"],
            ].map(([to, label]) => (
              <Link key={to} to={to}>
                {label}
                <Icon name="diagonal" size={18} />
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-signature">
          <Link className="footer-wordmark" to="/" aria-label="STEP — главная">
            <Wordmark />
          </Link>
          <div>
            <span>
              Обувь, одежда
              <br />и аксессуары
            </span>
            <button
              className="footer-top"
              aria-label="В начало страницы"
              onClick={() => {
                document.getElementById("main")?.focus({ preventScroll: true });
                window.scrollTo({
                  top: 0,
                  behavior: reduced ? "auto" : "smooth",
                });
              }}
            >
              <Icon name="arrow" size={24} />
            </button>
          </div>
        </div>
        <div className="footer-legal">
          <span>© {new Date().getFullYear()} STEP</span>
          <span>Концепт-магазин обуви и одежды</span>
          <Link to="/info/privacy">Конфиденциальность</Link>
        </div>
      </div>
    </footer>
  );
}
export function Breadcrumbs({
  items,
}: {
  items: { label: string; to?: string }[];
}) {
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <Link to="/">Главная</Link>
      {items.map((item, i) => (
        <React.Fragment key={i}>
          <Icon name="chevron" size={12} />
          {item.to ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
export function Empty({
  icon = "bag",
  title,
  children,
  action = "Перейти в каталог",
  to = "/catalog",
}: {
  icon?: string;
  title: string;
  children: React.ReactNode;
  action?: string;
  to?: string;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name={icon} size={36} />
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
      <Link className="button" to={to}>
        {action}
        <Icon name="arrow" size={18} />
      </Link>
    </div>
  );
}

export function MobileNav() {
  const { user, cart, favorites, setCartOpen, setAuthOpen } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <nav className="mobile-dock" aria-label="Мобильная навигация">
      <NavLink to="/" end aria-label="Главная">
        <Icon name="home" size={21} />
        <span>Главная</span>
      </NavLink>
      <NavLink to="/catalog" aria-label="Каталог">
        <Icon name="search" size={21} />
        <span>Каталог</span>
      </NavLink>
      <button
        className={location.pathname === "/cart" ? "active" : ""}
        aria-label={`Открыть корзину, ${count} товаров`}
        onClick={() => setCartOpen(true)}
      >
        <Icon name="bag" size={21} />
        {count > 0 && <b key={count}>{count}</b>}
        <span>Корзина</span>
      </button>
      <NavLink to="/favorites" aria-label={`Избранное, ${favorites.length}`}>
        <Icon name="heart" size={21} />
        <span>Избранное</span>
      </NavLink>
      <button
        className={location.pathname === "/account" ? "active" : ""}
        aria-label="Открыть профиль"
        onClick={() => (user ? navigate("/account") : setAuthOpen(true))}
      >
        <Icon name="user" size={21} />
        <span>Профиль</span>
      </button>
    </nav>
  );
}
