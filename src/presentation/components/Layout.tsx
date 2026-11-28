import React, { FormEvent, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../state/StoreProvider";
import Icon from "./Icon";
import { useReducedMotion } from "../hooks/useOrbitSpring";

export function Header() {
  const { user, favorites, cart, setCartOpen, setAuthOpen } = useStore();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    setMenu(false);
  }, [location.pathname, location.search]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/catalog?q=${encodeURIComponent(search.trim())}`);
    setMenu(false);
  };
  const openSearch = () => {
    setMenu(true);
    setTimeout(() => document.getElementById("header-search")?.focus(), 0);
  };
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <header
      className={`site-header ${location.pathname === "/" ? "header-home" : ""}`}
    >
      <div className="container header-main">
        <button
          className="icon-button mobile-menu"
          aria-label="Меню"
          aria-expanded={menu}
          aria-controls="site-menu"
          onClick={() => setMenu(!menu)}
        >
          <Icon name={menu ? "close" : "menu"} />
        </button>
        <nav className="desktop-nav" aria-label="Основная навигация">
          <NavLink to="/catalog">Каталог</NavLink>
          <Link to="/catalog?gender=women">Женщинам</Link>
          <Link to="/catalog?gender=men">Мужчинам</Link>
        </nav>
        <Link to="/" className="logo" aria-label="STEP — на главную">
          STEP
        </Link>
        <div className="header-actions">
          {user?.role === "admin" && (
            <Link className="header-admin" to="/admin">
              Админка
            </Link>
          )}
          <button
            className="icon-button"
            aria-label="Поиск"
            aria-expanded={menu}
            aria-controls="site-menu"
            onClick={openSearch}
          >
            <Icon name="search" size={20} />
          </button>
          <button
            className={`icon-button ${user ? "signed-in" : ""}`}
            aria-label="Личный кабинет"
            onClick={() => (user ? navigate("/account") : setAuthOpen(true))}
          >
            <Icon name="user" size={20} />
          </button>
          <Link
            className="icon-button header-favorite"
            to="/favorites"
            aria-label={`Избранное, ${favorites.length}`}
          >
            <Icon name="heart" size={20} />
            {favorites.length > 0 && (
              <span className="count small-count">{favorites.length}</span>
            )}
          </Link>
          <button
            className="bag-button"
            onClick={() => setCartOpen(true)}
            aria-label={`Корзина, ${count} товаров`}
          >
            <Icon name="bag" size={20} />
            <span key={count} className="count bag-count">
              {count}
            </span>
          </button>
        </div>
      </div>
      {menu && (
        <div
          id="site-menu"
          className="header-secondary menu-is-open"
          onKeyDown={(event) => {
            if (event.key === "Escape") setMenu(false);
          }}
        >
          <div className="container secondary-inner">
            <nav aria-label="Категории">
              <Link to="/catalog">Все вещи</Link>
              <Link to="/catalog?category=sneakers">Кроссовки</Link>
              <Link to="/catalog?category=shoes">Обувь</Link>
              <Link to="/catalog?category=clothing">Одежда</Link>
              <Link to="/catalog?category=accessories">Аксессуары</Link>
              <Link to="/favorites">Избранное</Link>
              {user?.role === "admin" && <Link to="/admin">Админка</Link>}
            </nav>
            <form className="header-search" onSubmit={submit}>
              <input
                id="header-search"
                aria-label="Поиск по каталогу"
                placeholder="Название, бренд или цвет"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button aria-label="Искать" type="submit">
                <Icon name="arrow" size={19} />
              </button>
            </form>
            <button
              className="icon-button close-menu"
              aria-label="Закрыть меню"
              onClick={() => setMenu(false)}
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>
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
          <span className="eyebrow">EXPLORE STEP</span>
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
            STEP<span>.</span>
          </Link>
          <div>
            <span>
              FOOTWEAR
              <br />& EVERYDAY ESSENTIALS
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
