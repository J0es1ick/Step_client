import React from "react";
import { Link } from "react-router-dom";
import { Product } from "../../domain/models";
import { money } from "../format";
import { useStore } from "../state/StoreProvider";
import Icon from "./Icon";
import { OrbitArtwork } from "./ProductArtwork";
export { ProductImage } from "./ProductImage";
export default function ProductCard({ product }: { product: Product }) {
  const { favorites, toggleFavorite, setQuickView } = useStore();
  const favorite = favorites.includes(product.id);
  return (
    <article className="product-card">
      <div className="card-heading">
        <Link className="card-title" to={`/product/${product.id}`}>
          <h3>{product.name}</h3>
          <span>{product.brand}</span>
        </Link>
        <button
          className={`favorite-button ${favorite ? "is-favorite" : ""}`}
          aria-label={`${favorite ? "Убрать из" : "Добавить в"} избранное: ${product.name}`}
          aria-pressed={favorite}
          onClick={() => toggleFavorite(product.id)}
        >
          <Icon name="heart" size={20} />
        </button>
      </div>
      <div className={`product-photo photo-${product.category}`}>
        <Link
          to={`/product/${product.id}`}
          aria-label={`Подробнее: ${product.name}`}
        >
          <div className="card-artwork" aria-hidden="true">
            <OrbitArtwork product={product} />
          </div>
        </Link>
        {product.badge && (
          <span className={`badge ${product.oldPrice ? "badge-sale" : ""}`}>
            {product.badge}
          </span>
        )}
        <button
          className="quick-button"
          aria-label={`Быстрый просмотр: ${product.name}`}
          onClick={() => setQuickView(product)}
        >
          <Icon name="plus" size={19} />
        </button>
      </div>
      <div className="card-bottom">
        <div className="card-price">
          <strong>{money(product.price)}</strong>
          {product.oldPrice && <del>{money(product.oldPrice)}</del>}
        </div>
        <span
          className="card-color"
          title={product.color}
          style={{ background: product.colorHex }}
        />
      </div>
    </article>
  );
}
export function ProductsState() {
  const { loading, error, refresh } = useStore();
  if (loading)
    return (
      <div
        className="product-grid"
        aria-label="Загрузка каталога"
        aria-busy="true"
      >
        {[1, 2, 3, 4].map((i) => (
          <div className="skeleton-card" key={i}>
            <div />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  if (error)
    return (
      <div className="empty-state">
        <Icon name="box" size={38} />
        <h2>Небольшая пауза</h2>
        <p>{error}</p>
        <button className="button" onClick={refresh}>
          Попробовать снова
        </button>
      </div>
    );
  return null;
}
