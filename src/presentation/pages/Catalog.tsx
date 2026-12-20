import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { filterProducts } from "../../application/filter-products";
import { Category } from "../../domain/models";
import Icon from "../components/Icon";
import { Breadcrumbs, Empty } from "../components/Layout";
import Modal from "../components/Modal";
import { ProductGrid, ProductsState } from "../components/ProductCard";
import { categories, money } from "../format";
import { useStore } from "../state/StoreProvider";

export default function Catalog() {
  const { products, loading, error } = useStore();
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState<URLSearchParams | null>(null);
  const options = draft ?? params;
  useEffect(() => {
    const desktop = window.matchMedia?.("(min-width: 761px)");
    const dismiss = () => {
      if (desktop?.matches) setDraft(null);
    };
    desktop?.addEventListener("change", dismiss);
    return () => desktop?.removeEventListener("change", dismiss);
  }, []);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(options);
    if (value) next.set(key, value);
    else next.delete(key);
    if (draft) setDraft(next);
    else setParams(next, { replace: key === "max" });
  };
  const filtered = useMemo(
    () => filterProducts(products, params, categories),
    [products, params],
  );
  const brands = Array.from(new Set(products.map((p) => p.brand)));
  const sizes = Array.from(
    new Set(
      products
        .filter(
          (p) =>
            !options.get("category") || p.category === options.get("category"),
        )
        .flatMap((p) => Object.keys(p.stock)),
    ),
  );
  const title = params.has("q")
    ? `Поиск: «${params.get("q")}»`
    : params.has("sale")
      ? "Специальные цены"
      : params.has("new")
        ? "Новые модели"
        : params.has("collection")
          ? "Коллекция выходного дня"
          : categories[params.get("category") as Category] ||
            (params.get("gender") === "women"
              ? "Женщинам"
              : params.get("gender") === "men"
                ? "Мужчинам"
                : "Каталог");
  const activeFilters = Array.from(params.keys()).filter((k) => k !== "sort");
  const resetButton = (
    <button
      className="reset-filters"
      onClick={() => (draft ? setDraft(new URLSearchParams()) : setParams({}))}
    >
      Сбросить{!draft && " фильтры"} <Icon name="close" size={15} />
    </button>
  );
  const filters = (
    <aside
      id="catalog-filters"
      className="filters"
      aria-label="Фильтры каталога"
    >
      <div className="filter-title">
        <h2>Фильтры</h2>
        <Icon name="filter" size={18} />
      </div>
      <fieldset>
        <legend>Для кого</legend>
        {[
          ["", "Для всех"],
          ["women", "Женщинам"],
          ["men", "Мужчинам"],
        ].map(([id, label]) => (
          <label className="radio-label" key={id}>
            <input
              type="radio"
              name="gender"
              checked={(options.get("gender") || "") === id}
              onChange={() => update("gender", id)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Бренд</legend>
        <select
          aria-label="Бренд"
          value={options.get("brand") || ""}
          onChange={(e) => update("brand", e.target.value)}
        >
          <option value="">Все бренды</option>
          {brands.map((brand) => (
            <option key={brand}>{brand}</option>
          ))}
        </select>
      </fieldset>
      <fieldset>
        <legend>
          Цена до <strong>{money(Number(options.get("max")) || 20000)}</strong>
        </legend>
        <input
          type="range"
          aria-label="Максимальная цена"
          min="1000"
          max="20000"
          step="500"
          value={options.get("max") || 20000}
          onChange={(e) => update("max", e.target.value)}
        />
        <div className="range-labels">
          <span>1 000 ₽</span>
          <span>20 000 ₽</span>
        </div>
      </fieldset>
      <fieldset>
        <legend>Размер</legend>
        <div className="filter-sizes">
          {sizes.map((size) => (
            <button
              key={size}
              className={options.get("size") === size ? "selected" : ""}
              aria-pressed={options.get("size") === size}
              onClick={() =>
                update("size", options.get("size") === size ? "" : size)
              }
            >
              {size}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={options.has("sale")}
          onChange={(e) => update("sale", e.target.checked ? "1" : "")}
        />
        Только со скидкой
      </label>
      {!draft && activeFilters.length > 0 && resetButton}
    </aside>
  );
  return (
    <div className="container page-content catalog-page">
      <Breadcrumbs items={[{ label: "Каталог" }]} />
      <div className="page-heading">
        <div>
          <span className="eyebrow">Коллекция STEP</span>
          <h1>{title}</h1>
        </div>
        <div className="catalog-heading-tools">
          <form
            className="catalog-search"
            key={params.get("q") || ""}
            onSubmit={(event) => {
              event.preventDefault();
              update(
                "q",
                String(
                  new FormData(event.currentTarget).get("query") || "",
                ).trim(),
              );
            }}
          >
            <Icon name="search" size={18} />
            <input
              name="query"
              defaultValue={params.get("q") || ""}
              placeholder="Модель, бренд или цвет"
              aria-label="Поиск товаров"
            />
            <button aria-label="Найти товары">
              <Icon name="arrow" size={18} />
            </button>
          </form>
          <span className="catalog-count" aria-live="polite">
            <span>Моделей в подборке: </span>
            <strong>{loading ? "…" : filtered.length}</strong>
          </span>
        </div>
      </div>
      <div className="catalog-toolbar">
        <button
          className="filter-toggle button button-light"
          aria-expanded={!!draft}
          aria-haspopup="dialog"
          aria-controls="catalog-filters"
          onClick={() => setDraft(new URLSearchParams(params))}
        >
          <Icon name="filter" size={18} />
          Фильтры{" "}
          {activeFilters.length > 0 && <span>{activeFilters.length}</span>}
        </button>
        <div className="catalog-chips">
          <button
            className={!params.get("category") ? "active" : ""}
            onClick={() => update("category", "")}
          >
            Всё
          </button>
          {Object.entries(categories).map(([key, label]) => (
            <button
              key={key}
              className={params.get("category") === key ? "active" : ""}
              onClick={() => update("category", key)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="sort-control">
          Сначала
          <select
            aria-label="Сортировка"
            value={params.get("sort") || ""}
            onChange={(e) => update("sort", e.target.value)}
          >
            <option value="">Рекомендуем</option>
            <option value="new">Новинки</option>
            <option value="price-asc">Дешевле</option>
            <option value="price-desc">Дороже</option>
          </select>
        </label>
      </div>
      <div className="catalog-layout">
        {draft ? (
          <Modal
            title="Фильтры каталога"
            className="filter-sheet"
            onClose={() => setDraft(null)}
          >
            {filters}
            <div className="apply-filters">
              {resetButton}
              <button
                className="button"
                onClick={() => {
                  setParams(draft);
                  setDraft(null);
                }}
              >
                Показать · {filterProducts(products, draft, categories).length}
              </button>
            </div>
          </Modal>
        ) : (
          filters
        )}
        <div className="catalog-results">
          {params.get("q") && (
            <div className="search-chip">
              {params.get("q")}
              <button
                className="icon-button"
                aria-label="Сбросить поиск"
                onClick={() => update("q", "")}
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          )}
          {loading || error ? (
            <ProductsState />
          ) : filtered.length ? (
            <ProductGrid products={filtered} catalog />
          ) : (
            <div className="empty-state">
              <Icon name="search" size={38} />
              <h2>Пока ничего не нашлось</h2>
              <p>Попробуй другой запрос или убери часть фильтров.</p>
              <button className="button" onClick={() => setParams({})}>
                Показать все товары
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export function Favorites() {
  const { products, favorites, loading, error } = useStore();
  const list = products.filter((p) => favorites.includes(p.id));
  return (
    <div className="container page-content favorites-page">
      <Breadcrumbs items={[{ label: "Избранное" }]} />
      <div className="page-heading">
        <div>
          <span className="eyebrow">Мой список</span>
          <h1>Избранное</h1>
          <p>Любимые вещи — всегда под рукой.</p>
        </div>
        <span className="catalog-count">
          <strong>{list.length}</strong> товаров
        </span>
      </div>
      {loading || error ? (
        <ProductsState />
      ) : list.length ? (
        <ProductGrid products={list} />
      ) : (
        <Empty icon="heart" title="Здесь будут твои любимые вещи">
          Нажми на сердечко у товара, чтобы сохранить его на потом.
        </Empty>
      )}
    </div>
  );
}
