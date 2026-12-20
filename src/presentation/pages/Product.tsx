import React, { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Product } from "../../domain/models";
import Icon from "../components/Icon";
import { Breadcrumbs, Empty } from "../components/Layout";
import Modal from "../components/Modal";
import ProductCard, { ProductsState } from "../components/ProductCard";
import ProductGallery from "../components/ProductGallery";
import { categories, money } from "../format";
import { useReducedMotion } from "../hooks/useOrbitSpring";
import { useStore } from "../state/StoreProvider";

// The confirmation in the purchase bar is always present. A small bag also
// travels towards the counter when both controls are actually on screen.
function animateBag(button: HTMLButtonElement) {
  const bag = document.querySelector<HTMLElement>(".bag-button");
  const icon = button.querySelector("svg");
  if (!bag || !icon || !button.animate || button.closest("dialog")) return;
  const from = icon.getBoundingClientRect();
  const to = bag.getBoundingClientRect();
  if (
    to.bottom <= 0 ||
    to.top < 0 ||
    from.top < 0 ||
    from.top > window.innerHeight
  )
    return;
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  const token = document.createElement("span");
  token.className = "bag-flight";
  token.setAttribute("aria-hidden", "true");
  token.style.left = `${from.left + from.width / 2 - 20}px`;
  token.style.top = `${from.top + from.height / 2 - 20}px`;
  token.appendChild(icon.cloneNode(true));
  document.body.appendChild(token);
  const flight = token.animate(
    [
      { transform: "scale(.6)", opacity: 0 },
      {
        transform: `translate(${x * 0.6 + 40}px,${y * 0.35}px) scale(1.15) rotate(12deg)`,
        opacity: 1,
        offset: 0.36,
      },
      { transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0 },
    ],
    { duration: 680, easing: "cubic-bezier(.32,.08,.32,1)" },
  );
  flight.oncancel = () => token.remove();
  flight.onfinish = () => {
    token.remove();
    if (bag.isConnected)
      bag.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], {
        duration: 360,
      });
  };
}
export function ProductDetails({
  product,
  quick = false,
}: {
  product: Product;
  quick?: boolean;
}) {
  const {
    cart,
    addToCart,
    favorites,
    toggleFavorite,
    setQuickView,
    setCartOpen,
  } = useStore();
  const [size, setSize] = useState(() => {
    const sizes = Object.keys(product.stock);
    return sizes.length === 1 && product.stock[sizes[0]] > 0 ? sizes[0] : "";
  });
  const sizesRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [celebration, setCelebration] = useState(0);
  const [showSizes, setShowSizes] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [justAdded, setAdded] = useState(false);
  const available = Object.values(product.stock).some((qty) => qty > 0);
  const favorite = favorites.includes(product.id);
  const quantity =
    cart.find((line) => line.productId === product.id && line.size === size)
      ?.quantity ?? 0;
  const added = justAdded && quantity > 0;
  const openCart = () => {
    setQuickView(null);
    setCartOpen(true);
  };
  const atLimit = !!size && quantity >= Math.min(product.stock[size], 20);
  const add = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!size) {
      setSizeError(true);
      sizesRef.current?.scrollIntoView?.({
        behavior: reduced ? "auto" : "smooth",
        block: "center",
      });
      sizesRef.current
        ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
        ?.focus({ preventScroll: true });
      return;
    }
    if (addToCart(product, size)) {
      if (!reduced) animateBag(event.currentTarget);
      setAdded(true);
      setCelebration((value) => value + 1);
    }
  };
  const favoriteButton = (
    <button
      type="button"
      className={`button button-outline save-product ${favorite ? "is-favorite" : ""}`}
      aria-label={favorite ? "Убрать из избранного" : "Добавить в избранное"}
      aria-pressed={favorite}
      onClick={() => toggleFavorite(product.id)}
    >
      <Icon name="heart" />
    </button>
  );
  return (
    <div className={`product-detail ${quick ? "quick-detail" : ""}`}>
      <div className="product-title-block">
        <div className="product-title-copy">
          <span className="eyebrow">
            <i aria-hidden="true" className="speed-mark" />
            {product.brand} · {categories[product.category]}
          </span>
          <h1>{product.name}</h1>
          <div className="detail-price">
            <strong>{money(product.price)}</strong>
            {product.oldPrice && <del>{money(product.oldPrice)}</del>}
          </div>
        </div>
        {!quick && favoriteButton}
      </div>
      <ProductGallery product={product} />
      <div className="product-info">
        <div className="color-choice">
          <span
            className="color-dot"
            style={{ background: product.colorHex }}
          />
          <span>
            Цвет: <strong>{product.color}</strong>
          </span>
        </div>
        <div className="size-heading">
          <strong>
            Выбери размер{" "}
            <span className="size-unit">
              {product.category === "shoes" || product.category === "sneakers"
                ? "EU"
                : ""}
            </span>
          </strong>
          <button
            className="text-link"
            aria-expanded={showSizes}
            aria-controls={`size-guide-${product.id}`}
            onClick={() => setShowSizes(!showSizes)}
          >
            Таблица размеров
          </button>
        </div>
        <div
          ref={sizesRef}
          className={`size-selector ${sizeError ? "has-error" : ""}`}
          role="group"
          aria-label="Размер"
          aria-describedby={sizeError ? `size-error-${product.id}` : undefined}
        >
          {Object.entries(product.stock).map(([value, quantity]) => (
            <button
              key={value}
              className={size === value ? "selected" : ""}
              disabled={!quantity}
              aria-pressed={size === value}
              title={!quantity ? "Нет в наличии" : `${quantity} шт. в наличии`}
              onClick={() => {
                setSize(value);
                setSizeError(false);
                setAdded(false);
              }}
            >
              {value}
            </button>
          ))}
        </div>
        {sizeError && (
          <p
            id={`size-error-${product.id}`}
            className="field-error"
            role="alert"
          >
            Сначала выбери размер.
          </p>
        )}
        {showSizes && (
          <div className="size-guide" id={`size-guide-${product.id}`}>
            <p>
              {product.category === "accessories"
                ? "У этой модели единый размер."
                : product.category === "clothing"
                  ? "Размеры унисекс. Для свободной посадки выбирай на размер больше."
                  : "Измерь стопу от пятки до самого длинного пальца. Если между размерами — выбирай больший."}
            </p>
            {product.category !== "clothing" &&
            product.category !== "accessories" ? (
              <table>
                <thead>
                  <tr>
                    <th>EU</th>
                    {[
                      "36",
                      "37",
                      "38",
                      "39",
                      "40",
                      "41",
                      "42",
                      "43",
                      "44",
                      "45",
                    ].map((s) => (
                      <th key={s}>{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>См</th>
                    {[
                      "23",
                      "23,5",
                      "24",
                      "24,5",
                      "25",
                      "26",
                      "26,5",
                      "27",
                      "28",
                      "28,5",
                    ].map((s) => (
                      <td key={s}>{s}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            ) : (
              <Link to="/info/sizes" onClick={() => setQuickView(null)}>
                Подробный гид по размерам →
              </Link>
            )}
          </div>
        )}
        <div className="purchase-actions">
          <div className="purchase-price">
            <span>{size ? `Размер ${size}` : "Выбери размер"}</span>
            <strong>{money(product.price)}</strong>
          </div>
          <div className="add-row">
            <button
              className={`button add-to-cart ${added ? "button-added" : ""}`}
              disabled={!available || (atLimit && added)}
              onClick={atLimit ? openCart : add}
            >
              <span
                key={celebration}
                className={`add-button-content ${added ? "just-added" : ""}`}
              >
                <Icon name={added ? "check" : "bag"} size={20} />
                {!available
                  ? "Скоро вернётся"
                  : added
                    ? "Добавлено в корзину"
                    : atLimit
                      ? "Перейти в корзину"
                      : "Добавить в корзину"}
              </span>
              <Icon name="arrow" size={19} />
            </button>
            {quick && favoriteButton}
          </div>
          <div
            className={`cart-feedback ${added ? "is-visible" : ""}`}
            aria-live="polite"
          >
            {added && (
              <div className="cart-receipt" key={celebration}>
                <span className="receipt-check">
                  <Icon name="check" size={17} />
                </span>
                <span>
                  <strong>{quantity} шт. в корзине</strong>
                  <span>
                    {atLimit
                      ? "Достигнут лимит для размера " + size
                      : `Размер ${size} уже в корзине`}
                  </span>
                </span>
                <button className="text-link" onClick={openCart}>
                  К корзине <Icon name="arrow" size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
        <p key={size} className="stock-note">
          <span className={available ? "stock-dot" : "stock-dot unavailable"} />
          {available
            ? size
              ? `Размер ${size} в наличии`
              : "В наличии · можно заказывать"
            : "Сейчас нет в наличии"}
        </p>
        <div className="product-promises">
          <span>
            <Icon name="truck" size={20} />
            Бесплатно от 10 000 ₽
          </span>
          <span>
            <Icon name="shield" size={20} />
            Оплата при получении
          </span>
        </div>
        {quick ? (
          <Link
            className="text-link full-product-link"
            to={`/product/${product.id}`}
            onClick={() => setQuickView(null)}
          >
            Открыть карточку <Icon name="arrow" size={18} />
          </Link>
        ) : (
          <div className="product-accordions">
            <details open>
              <summary>О модели</summary>
              <p className="detail-description">{product.description}</p>
            </details>
            <details>
              <summary>Состав и уход</summary>
              <p>{product.material}</p>
              <p>
                Ориентируйся на рекомендации на ярлыке. Для обуви используй
                мягкую щётку и средства для соответствующего материала.
              </p>
            </details>
            <details>
              <summary>Доставка и оплата</summary>
              <p>
                Курьером — 490 ₽, от 10 000 ₽ бесплатно. Самовывоз бесплатно по
                согласованию. Оплата при получении. Срок и адрес самовывоза
                подтвердит менеджер.
              </p>
            </details>
            <details>
              <summary>Возврат и обмен</summary>
              <p>
                Если вещь не подошла, открой раздел «Возврат и обмен». Сохрани
                товарный вид, упаковку и подтверждение заказа.
              </p>
              <Link to="/info/returns">Подробнее →</Link>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
export function QuickView() {
  const { quickView, setQuickView } = useStore();
  return quickView ? (
    <Modal
      title={`Быстрый просмотр: ${quickView.name}`}
      onClose={() => setQuickView(null)}
      wide
    >
      <ProductDetails key={quickView.id} product={quickView} quick />
    </Modal>
  ) : null;
}
export default function ProductPage() {
  const { id } = useParams();
  const { products, loading, error } = useStore();
  const product = products.find((p) => p.id === id);
  return (
    <div className="container page-content product-page">
      <Breadcrumbs
        items={[
          { label: "Каталог", to: "/catalog" },
          { label: product?.name || "Товар" },
        ]}
      />
      {loading || error ? (
        <ProductsState />
      ) : product ? (
        <>
          <ProductDetails key={product.id} product={product} />
          <section className="section">
            <div className="section-heading">
              <div>
                <h2>Другие модели</h2>
              </div>
              <Link className="text-link" to="/catalog">
                В каталог <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div className="product-grid">
              {products
                .filter((p) => p.id !== product.id)
                .slice(0, 4)
                .map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
            </div>
          </section>
        </>
      ) : (
        <Empty title="Эта вещь пока недоступна">
          Но в каталоге наверняка найдётся что-то твоё.
        </Empty>
      )}
    </div>
  );
}
