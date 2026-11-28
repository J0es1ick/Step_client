import React, { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import ProductCard, { ProductsState } from "../components/ProductCard";
import Showcase from "../components/Showcase";
import { OrbitArtwork } from "../components/ProductArtwork";
import { useStore } from "../state/StoreProvider";

const categories = [
  {
    id: "sneakers",
    label: "Кроссовки",
    product: "sage-runner",
    note: "В своём ритме",
  },
  {
    id: "clothing",
    label: "Одежда",
    product: "weekend-hoodie",
    note: "Твой мягкий знак",
  },
  {
    id: "accessories",
    label: "Аксессуары",
    product: "daily-pack",
    note: "Всё дело в деталях",
  },
  {
    id: "shoes",
    label: "Обувь",
    product: "terra-walk",
    note: "Куда захочется",
  },
];

export default function Home() {
  const { products, loading, error } = useStore();
  const [tab, setTab] = useState("all");
  const featuredApparel = products.find(
    (product) => product.category === "clothing",
  );
  const featured = products
    .filter((product) => tab === "all" || product.category === tab)
    .slice(0, 4);
  return (
    <>
      <Showcase />
      <div
        className="collection-values container"
        aria-label="Философия коллекции"
      >
        <span>Меньше лишнего. Больше тебя.</span>
        <span>Обувь / Одежда / Детали</span>
        <span>Everyday, elevated.</span>
      </div>
      <div className="container">
        <section
          className="section category-section"
          aria-labelledby="category-title"
        >
          <div className="section-heading">
            <h2 id="category-title">Твой следующий шаг.</h2>
            <Link className="text-link" to="/catalog">
              Смотреть всё <Icon name="arrow" size={18} />
            </Link>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => {
              const product =
                products.find((item) => item.id === category.product) ||
                products.find((item) => item.category === category.id);
              return (
                <Link
                  key={category.id}
                  className={`mood-category mood-category-${index}`}
                  to={`/catalog?category=${category.id}`}
                >
                  <span className="category-note">{category.note}</span>
                  <span className="category-number">0{index + 1}</span>
                  <div className="category-art" aria-hidden="true">
                    {product && <OrbitArtwork product={product} />}
                  </div>
                  <span className="category-label">
                    {category.label}
                    <span>
                      <Icon name="arrow" size={20} />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="style-story">
          <div className="story-copy">
            <span className="eyebrow">THE OFF-DUTY UNIFORM / 02</span>
            <h2>
              Комфорт.
              <br />
              <span>Без компромиссов.</span>
            </h2>
            <p>
              Мягкие фактуры, свободные формы и вещи, к которым хочется
              возвращаться. Твой ритм задаёт правила.
            </p>
            <Link className="button" to="/catalog?category=clothing">
              Коллекция одежды <Icon name="diagonal" size={20} />
            </Link>
          </div>
          <div className="story-product" aria-hidden="true">
            <span className="story-wordmark">SOFT</span>
            {featuredApparel && <OrbitArtwork product={featuredApparel} />}
            <span className="story-product-tag">
              WEEKEND ESSENTIALS <Icon name="plus" size={16} />
            </span>
          </div>
        </section>
        <section
          className="section collection-section"
          id="collection"
          tabIndex={-1}
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE CURATED SELECTION</span>
              <h2>Выбрано для тебя.</h2>
            </div>
            <Link className="text-link" to="/catalog">
              Весь каталог <Icon name="diagonal" size={18} />
            </Link>
          </div>
          <div className="collection-toolbar">
            <div className="tabs" aria-label="Подборка товаров">
              {[
                ["all", "Все вещи"],
                ["sneakers", "Кроссовки"],
                ["clothing", "Одежда"],
                ["accessories", "Аксессуары"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={tab === id ? "active" : ""}
                  aria-pressed={tab === id}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="collection-index">ФОРМА, КОТОРАЯ ОСТАЁТСЯ</span>
          </div>
          {loading || error ? (
            <ProductsState />
          ) : featured.length ? (
            <div className="product-grid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="muted">В этой подборке пока нет товаров.</p>
          )}
        </section>
        <section className="service-row" aria-label="Покупать просто">
          <div>
            <span aria-hidden="true">
              <Icon name="truck" size={30} />
            </span>
            <h3>Навстречу хорошему</h3>
            <p>Доставка бесплатно от 10 000 ₽</p>
            <Link to="/info/delivery">
              Доставка и оплата <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div>
            <span aria-hidden="true">
              <Icon name="check" size={30} />
            </span>
            <h3>Сядет как надо</h3>
            <p>Поможем найти свой размер</p>
            <Link to="/info/sizes">
              Гид по размерам <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div>
            <span aria-hidden="true">
              <Icon name="return" size={30} />
            </span>
            <h3>Можно передумать</h3>
            <p>Возврат и обмен без загадок</p>
            <Link to="/info/returns">
              Условия возврата <Icon name="arrow" size={16} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
