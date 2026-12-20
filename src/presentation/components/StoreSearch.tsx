import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { filterProducts } from "../../application/filter-products";
import { categories, money } from "../format";
import { useStore } from "../state/StoreProvider";
import Icon from "./Icon";
import Modal from "./Modal";
import { OrbitArtwork } from "./ProductArtwork";

export default function StoreSearch({
  close,
  menu,
}: {
  close: () => void;
  menu: boolean;
}) {
  const { products, user, loading, error } = useStore();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const text = query.trim();
  const matches = filterProducts(
    products,
    new URLSearchParams({ q: text }),
    categories,
  );
  const destination = text
    ? `/catalog?q=${encodeURIComponent(text)}`
    : "/catalog";
  useEffect(() => {
    if (!menu) input.current?.focus();
  }, [menu]);
  return (
    <Modal
      title={menu ? "Меню" : "Поиск по каталогу"}
      onClose={close}
      className="search-modal"
    >
      <h2>{menu ? "Меню" : "Поиск"}</h2>
      <form
        className="lookup"
        onSubmit={(event) => {
          event.preventDefault();
          close();
          navigate(destination);
        }}
      >
        <Icon name="search" size={21} />
        <input
          aria-label="Поиск по каталогу"
          ref={input}
          placeholder="Модель, бренд или цвет"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
        {query && (
          <button
            aria-label="Очистить запрос"
            type="button"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
          >
            <Icon name="close" size={17} />
          </button>
        )}
        <button aria-label="Искать" type="submit">
          <Icon name="arrow" size={20} />
        </button>
      </form>
      {!text && menu ? (
        <nav className="lookup-nav" aria-label="Навигация по магазину">
          {[
            ["/catalog", "Весь каталог"],
            ["/catalog?gender=women", "Женщинам"],
            ["/catalog?gender=men", "Мужчинам"],
            ["/catalog?category=sneakers", "Кроссовки"],
            ["/catalog?category=clothing", "Одежда"],
            ["/catalog?category=accessories", "Аксессуары"],
            ["/catalog?sale=1", "Скидки"],
            ["/favorites", "Избранное"],
            ...(user?.role === "admin"
              ? [["/admin", "Управление магазином"]]
              : []),
          ].map(([to, name]) => (
            <Link key={to} to={to} onClick={close}>
              {name}
              <Icon name="diagonal" size={18} />
            </Link>
          ))}
        </nav>
      ) : (
        <div className="lookup-results">
          <p role="status">
            {loading
              ? "Ищем модели…"
              : error
                ? "Не удалось загрузить каталог"
                : !text
                  ? "В фокусе"
                  : matches.length
                    ? `Найдено: ${matches.length}`
                    : "Ничего не найдено. Попробуй другое название или цвет."}
          </p>
          {matches.slice(0, 4).map((p) => (
            <Link
              className="lookup-item"
              key={p.id}
              onClick={close}
              to={`/product/${p.id}`}
            >
              <span className="lookup-art" aria-hidden="true">
                <OrbitArtwork product={p} />
              </span>
              <span>
                {p.name}
                <small>{p.brand}</small>
              </span>
              <strong>{money(p.price)}</strong>
            </Link>
          ))}
          <Link
            to={matches.length ? destination : "/catalog"}
            className="button"
            onClick={close}
          >
            {text && matches.length ? "Все результаты" : "Весь каталог"}{" "}
            <Icon name="diagonal" size={18} />
          </Link>
        </div>
      )}
    </Modal>
  );
}
