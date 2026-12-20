import React, { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { ProductGrid, ProductsState } from "../components/ProductCard";
import Showcase from "../components/Showcase";
import { assetUrl } from "../assets";
import { useStore } from "../state/StoreProvider";

export default function Home() {
  const { products, loading, error } = useStore();
  const [tab, setTab] = useState("all");
  const featured = products
    .filter((p) => tab === "all" || p.category === tab)
    .slice(0, 4);
  return (
    <>
      <Showcase />
      <div className="container home-sections">
        <section
          className="selection-section"
          id="collection"
          tabIndex={-1}
          aria-labelledby="selection-title"
        >
          <div className="selection-heading">
            <h2 id="selection-title">В фокусе</h2>
            <Link to="/catalog" className="text-link">
              Весь каталог <Icon name="diagonal" size={19} />
            </Link>
            <div className="selection-tabs" aria-label="Подборка товаров">
              {[
                ["all", "Все"],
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
          </div>
          {loading || error ? (
            <ProductsState />
          ) : featured.length ? (
            <ProductGrid products={featured} />
          ) : (
            <p className="muted">В этой подборке пока нет товаров.</p>
          )}
        </section>
        <section
          className="collection-stories"
          aria-label="Коллекции одежды и аксессуаров"
        >
          {[
            ["clothing", "Одежда"],
            ["accessories", "Аксессуары"],
          ].map(([id, title]) => (
            <Link
              key={id}
              to={`/catalog?category=${id}`}
              className={`collection-story story-${id}`}
            >
              <img
                src={assetUrl("/media/step-lookbook.png")}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <h2>{title}</h2>
              <span>
                <Icon name="diagonal" size={24} />
              </span>
            </Link>
          ))}
        </section>
        <nav className="shopping-guide" aria-label="Информация о покупке">
          <Link to="/info/delivery">
            <Icon name="truck" size={23} />
            <span>
              <strong>Доставка</strong>
              <small>Бесплатно от 10 000 ₽</small>
            </span>
            <Icon name="arrow" size={18} />
          </Link>
          <Link to="/info/sizes">
            <Icon name="box" size={23} />
            <span>
              <strong>Размер и посадка</strong>
              <small>Подробный гид</small>
            </span>
            <Icon name="arrow" size={18} />
          </Link>
          <Link to="/info/returns">
            <Icon name="return" size={23} />
            <span>
              <strong>Возврат и обмен</strong>
              <small>Условия и порядок</small>
            </span>
            <Icon name="arrow" size={18} />
          </Link>
        </nav>
      </div>
    </>
  );
}
