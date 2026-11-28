import React, { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import ProductCard, { ProductsState } from "../components/ProductCard";
import Showcase from "../components/Showcase";
import { OrbitArtwork } from "../components/ProductArtwork";
import { useStore } from "../state/StoreProvider";

export default function Home() {
  const { products, loading, error } = useStore();
  const [tab, setTab] = useState("all");
  const apparel = products.find((p) => p.category === "clothing");
  const accessory = products.find((p) => p.category === "accessories");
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
            <div>
              <span className="eyebrow">SELECTED / 01</span>
              <h2 id="selection-title">В фокусе</h2>
            </div>
            <Link to="/catalog" className="text-link">
              Все модели <Icon name="diagonal" size={19} />
            </Link>
          </div>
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
        <section
          className="collection-stories"
          aria-label="Коллекции одежды и аксессуаров"
        >
          <Link
            to="/catalog?category=clothing"
            className="collection-story apparel-story"
          >
            <div className="collection-story-heading">
              <span className="eyebrow">THE SOFT COLLECTION / 02</span>
              <h2>
                Свободная
                <br />
                форма.
              </h2>
              <p>
                Объёмные силуэты.
                <br />
                Мягкий хлопок.
              </p>
            </div>
            <div className="collection-story-art" aria-hidden="true">
              {apparel && <OrbitArtwork product={apparel} />}
            </div>
            <span className="collection-story-link">
              Смотреть одежду{" "}
              <span>
                <Icon name="arrow" size={22} />
              </span>
            </span>
          </Link>
          <Link
            to="/catalog?category=accessories"
            className="collection-story accessory-story"
          >
            <div className="collection-story-heading">
              <span className="eyebrow">DAILY OBJECTS / 03</span>
              <h2>Всё с собой.</h2>
            </div>
            <div className="collection-story-art" aria-hidden="true">
              {accessory && <OrbitArtwork product={accessory} />}
            </div>
            <span className="collection-story-link">
              Аксессуары{" "}
              <span>
                <Icon name="arrow" size={22} />
              </span>
            </span>
          </Link>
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
