import React, { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useOrbitSpring";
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
  const sizes = Object.keys(product.stock).filter(
    (size) => product.stock[size] > 0,
  );
  return (
    <article
      className="product-card"
      style={{ "--card-tone": product.colorHex } as React.CSSProperties}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        event.currentTarget.style.setProperty("--card-turn", `${x * 16}deg`);
        event.currentTarget.style.setProperty("--card-x", `${x * 16}px`);
        event.currentTarget.style.setProperty("--card-y", `${y * 14}px`);
      }}
    >
      <div className={`product-photo photo-${product.category}`}>
        <Link
          to={`/product/${product.id}`}
          aria-label={`Подробнее: ${product.name}`}
          tabIndex={-1}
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
          className={`favorite-button ${favorite ? "is-favorite" : ""}`}
          aria-label={`${favorite ? "Убрать из" : "Добавить в"} избранное: ${product.name}`}
          aria-pressed={favorite}
          onClick={() => toggleFavorite(product.id)}
        >
          <Icon name="heart" size={20} />
        </button>
        <div className="card-sizes" aria-hidden="true">
          {sizes.slice(0, 4).map((size) => (
            <span key={size}>{size}</span>
          ))}
          {sizes.length > 4 && <span>+{sizes.length - 4}</span>}
        </div>
        <button
          className="quick-button"
          aria-label={`Быстрый просмотр: ${product.name}`}
          onClick={() => setQuickView(product)}
        >
          <Icon name="plus" size={20} />
        </button>
      </div>
      <div className="card-bottom">
        <Link className="card-title" to={`/product/${product.id}`}>
          <h3>{product.name}</h3>
          <span>
            <i
              className="card-color"
              style={{ background: product.colorHex }}
            />
            {product.color}
          </span>
        </Link>
        <div className="card-price">
          <strong>{money(product.price)}</strong>
          {product.oldPrice && <del>{money(product.oldPrice)}</del>}
        </div>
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

// Read grid positions without transforms. Retained items move to their new slots
// while new items use the same reveal as the rest of the storefront.
export function ProductGrid({
  products,
  catalog = false,
}: {
  products: Product[];
  catalog?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef(
    new Map<HTMLElement, { left: number; top: number }>(),
  );
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    if (!ref.current || reduced) {
      previous.current.clear();
      return;
    }
    const positions = new Map<HTMLElement, { left: number; top: number }>();
    for (const node of Array.from(ref.current.children)) {
      if (node instanceof HTMLElement)
        positions.set(node, { left: node.offsetLeft, top: node.offsetTop });
    }
    const moves: Animation[] = [];
    positions.forEach(({ left, top }, card) => {
      const old = previous.current.get(card);
      if (!old || !card.animate || card.dataset.motion === "pending") return;
      const x = old.left - left,
        y = old.top - top;
      if (x || y)
        moves.push(
          card.animate(
            [
              { transform: `translate(${x}px,${y}px) scale(.96)` },
              { transform: "none" },
            ],
            { duration: 540, easing: "cubic-bezier(.22,1,.36,1)" },
          ),
        );
    });
    previous.current = positions;
    return () => moves.forEach((move) => move.cancel());
  }, [products, reduced]);
  return (
    <div
      ref={ref}
      className={catalog ? "product-grid catalog-product-grid" : "product-grid"}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
