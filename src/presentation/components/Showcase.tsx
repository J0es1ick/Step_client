import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Product } from "../../domain/models";
import { money } from "../format";
import {
  useOrbitSpring,
  useReducedMotion,
  wrapIndex,
} from "../hooks/useOrbitSpring";
import { useStore } from "../state/StoreProvider";
import Icon from "./Icon";
import { OrbitArtwork } from "./ProductArtwork";
import { TrackArtwork } from "./ShowroomArt";

const categoryOptions = [
  { id: "shoes", label: "Обувь", icon: "sneaker" },
  { id: "clothing", label: "Одежда", icon: "shirt" },
  { id: "accessories", label: "Аксессуары", icon: "pack" },
] as const;
type Selection = (typeof categoryOptions)[number]["id"];
const number = (value: number) => String(value).padStart(2, "0");
const rotationMs = 10500;

function ProductCaption({
  product,
  favorite,
  onFavorite,
}: {
  product: Product;
  favorite: boolean;
  onFavorite?: (id: string) => void;
}) {
  const name = product.name.trim();
  const compact =
    name.length > 18 ||
    name.split(/\s+/).length > 2 ||
    name.split(/\s+/).some((word) => word.length > 8);
  return (
    <div className="orbit-caption">
      <div className="caption-copy" key={product.id}>
        <div className="orbit-kicker">
          <span className="speed-mark" aria-hidden="true" />
          {product.brand}
          <span className="kicker-divider" />
          {product.badge || "Коллекция"}
        </div>
        <h1 className={`orbit-name${compact ? " long-name" : ""}`} title={name}>
          {name.split(/\s+/).map((word, i) => (
            <React.Fragment key={i}>
              {i > 0 && " "}
              <span>{word}</span>
            </React.Fragment>
          ))}
        </h1>
        <div className="orbit-variant">
          <i style={{ backgroundColor: product.colorHex }} />
          <span>{product.color}</span>
        </div>
        <div className="orbit-price">
          <strong>{money(product.price)}</strong>
          {product.oldPrice && <del>{money(product.oldPrice)}</del>}
        </div>
      </div>
      <div className="orbit-actions">
        <Link
          className="showcase-cta"
          aria-label="Смотреть модель"
          to={`/product/${product.id}`}
        >
          Смотреть модель <Icon name="diagonal" size={21} />
        </Link>
        {onFavorite && (
          <button
            className={`save-product orbit-save ${favorite ? "is-favorite" : ""}`}
            aria-label={
              favorite ? "Убрать из избранного" : "Добавить в избранное"
            }
            aria-pressed={favorite}
            onClick={() => onFavorite(product.id)}
          >
            <Icon name="heart" size={22} />
          </button>
        )}
      </div>
    </div>
  );
}

export function OrbitCollection({
  products,
  motion,
  reduced,
  onPreview,
  favorites = [],
  onFavorite,
  onToggleMotion,
}: {
  products: Product[];
  motion: boolean;
  reduced: boolean;
  onPreview: (product: Product) => void;
  favorites?: string[];
  onFavorite?: (id: string) => void;
  onToggleMotion?: () => void;
}) {
  const { position, sway, current, target, dragTo, animateTo } =
    useOrbitSpring(reduced);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const surface = useRef<HTMLDivElement>(null);
  const count = products.length;
  const selected = wrapIndex(active, count);
  const product = products[selected];
  const playing = motion && !reduced && count > 1;
  const running = playing && visible && !hovered && !dragging && !focused;
  const goTo = (next: number) => {
    const value = Math.round(next);
    setActive(wrapIndex(value, count));
    animateTo(value);
  };
  const nextProduct = (direction: number) =>
    goTo(Math.round(target.current) + direction);
  const selectProduct = (index: number) => {
    const from = Math.round(target.current);
    const delta = wrapIndex(index - from, count);
    goTo(from + (delta > count / 2 ? delta - count : delta));
  };
  useEffect(() => {
    const element = surface.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const pointer = useRef<{
    id: number;
    x: number;
    y: number;
    position: number;
    lastX: number;
    moved: boolean;
    stepWidth: number;
  } | null>(null);
  const suppressClick = useRef(false);
  const pointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    if (event.button !== 0 || count < 2) return;
    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      position: current.current,
      lastX: event.clientX,
      moved: false,
      stepWidth: event.currentTarget.clientWidth < 600 ? 190 : 315,
    };
  };
  const pointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
      pointer.current = null;
      return;
    }
    if (!start.moved && Math.abs(dx) < 8) return;
    if (!start.moved) {
      start.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);

      suppressClick.current = true;
    }
    start.lastX = event.clientX;
    const next = start.position - dx / start.stepWidth;
    dragTo(next);
    setActive(wrapIndex(Math.round(next), count));
  };
  const pointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (start.moved) {
      const delta = start.x - start.lastX;
      const steps =
        Math.round(delta / start.stepWidth) ||
        (Math.abs(delta) > 35 ? Math.sign(delta) : 0);
      goTo(Math.round(start.position) + steps);
    }
  };
  const trackPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerMove(event);
    if (reduced || event.pointerType !== "mouse" || pointer.current || !motion)
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--tilt", `${x * 9}deg`);
    event.currentTarget.style.setProperty("--lift", `${y * 22}px`);
    event.currentTarget.style.setProperty("--drift", `${x * 28}px`);
  };
  const resetPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.removeProperty("--tilt");
    event.currentTarget.style.removeProperty("--lift");
    event.currentTarget.style.removeProperty("--drift");
  };
  if (!product) return null;
  return (
    <div
      ref={surface}
      className={`orbit-collection ${!visible || !motion || reduced ? "motion-paused" : ""}`}
      style={
        {
          "--product-tone": product.colorHex,
          "--rotation-time": `${rotationMs}ms`,
        } as React.CSSProperties
      }
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) =>
        setFocused(event.target.matches(":focus-visible"))
      }
      onBlurCapture={() => setFocused(false)}
    >
      <div className="track-wrap" key={product.id} aria-hidden="true">
        <TrackArtwork />
      </div>
      <ProductCaption
        product={product}
        favorite={favorites.includes(product.id)}
        onFavorite={onFavorite}
      />
      <div
        className={`orbit-stage ${dragging ? "is-dragging" : ""}`}
        role="group"
        aria-roledescription="карусель"
        aria-label="Круговая витрина товаров. Листайте стрелками или перетаскиванием"
        tabIndex={0}
        onPointerDown={pointerDown}
        onPointerMove={trackPointer}
        onPointerLeave={resetPointer}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onDragStart={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            if (count > 1) nextProduct(event.key === "ArrowRight" ? 1 : -1);
          }
          if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            selectProduct(event.key === "Home" ? 0 : count - 1);
          }
        }}
      >
        <span className="orbit-floor" aria-hidden="true" />
        {products.map((item, index) => {
          // Project the circular track onto the stage. Only its near arc is in focus.
          const distance =
            wrapIndex(index - position + count / 2, count) - count / 2;
          const angle = (distance * Math.PI) / 2;
          const x = Math.sin(angle);
          const depth = Math.max(0, Math.cos(angle));
          const opacity = Math.min(1, depth * 1.5);
          const front = index === selected;
          return (
            <button
              type="button"
              key={item.id}
              className={`orbit-item ${front ? "is-active" : ""}`}
              data-category={item.category}
              tabIndex={front ? 0 : -1}
              aria-hidden={!front}
              aria-label={`Быстрый просмотр: ${item.name}`}
              onClick={(event) => {
                if (!suppressClick.current || event.detail === 0)
                  onPreview(item);
                suppressClick.current = false;
              }}
              style={{
                transform: `translate3d(${x * 61}%,${(1 - depth) * 38}%,0) scale(${0.25 + 0.75 * depth}) rotate(${x * 23}deg)`,
                visibility: Math.abs(distance) >= 1 ? "hidden" : "visible",
                opacity,
                zIndex: Math.round(depth * 100),
              }}
            >
              <span
                className="orbit-sway"
                style={{ transform: `rotate(${sway * 0.68}deg)` }}
              >
                <span className="orbit-float">
                  <span className="orbit-tilt">
                    <OrbitArtwork product={item} />
                  </span>
                </span>
              </span>
            </button>
          );
        })}
        <button
          className="orbit-peek"
          aria-label="Рассмотреть модель"
          onClick={() => onPreview(product)}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <Icon name="plus" size={22} />
          <span>Быстрый просмотр</span>
        </button>
      </div>
      <div className="orbit-controls" aria-label="Перелистывание товаров">
        <button
          className="orbit-arrow previous"
          type="button"
          aria-label="Предыдущий товар"
          disabled={count < 2}
          onClick={() => nextProduct(-1)}
        >
          <Icon name="arrow" size={21} />
        </button>
        <button
          className="orbit-arrow"
          type="button"
          aria-label="Следующий товар"
          disabled={count < 2}
          onClick={() => nextProduct(1)}
        >
          <Icon name="arrow" size={21} />
        </button>
        <div className="orbit-counter" aria-hidden="true">
          <strong key={product.id}>{number(selected + 1)}</strong>
          <span className="orbit-progress">
            <span style={{ transform: `scaleX(${(selected + 1) / count})` }} />
          </span>
          <span>{number(count)}</span>
        </div>
        {onToggleMotion && !reduced && count > 1 && (
          <button
            className="motion-toggle"
            aria-label={motion ? "Остановить анимацию" : "Включить анимацию"}
            aria-pressed={!motion}
            onClick={onToggleMotion}
          >
            <Icon
              name={motion ? "pause" : "play"}
              size={14}
              strokeWidth={2.5}
            />
            {playing && (
              <svg key={product.id} viewBox="0 0 36 36" aria-hidden="true">
                <circle
                  cx={18}
                  cy={18}
                  r={16}
                  pathLength={100}
                  style={{ animationPlayState: running ? "running" : "paused" }}
                  onAnimationEnd={() => {
                    if (running) nextProduct(1);
                  }}
                />
              </svg>
            )}
          </button>
        )}
      </div>
      <div
        className="orbit-rail"
        aria-label="Товар в коллекции"
        style={{ "--items": count } as React.CSSProperties}
      >
        {products.map((item, index) => (
          <button
            key={item.id}
            aria-label={`Перейти к ${item.name}`}
            aria-pressed={index === selected}
            onClick={() => selectProduct(index)}
            title={item.name}
          >
            <span aria-hidden="true">
              <OrbitArtwork product={item} />
            </span>
          </button>
        ))}
      </div>
      <a
        className="orbit-browse"
        href="#collection"
        aria-label="К подборке"
        onClick={(event) => {
          event.preventDefault();
          const collection = document.getElementById("collection");
          collection?.focus({ preventScroll: true });
          collection?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        }}
      >
        <Icon name="arrow" size={18} />
      </a>
      <span
        className="sr-only"
        role="status"
        aria-live={running ? "off" : "polite"}
      >
        {selected + 1} из {count}: {product.name}, {money(product.price)}
      </span>
    </div>
  );
}
export default function Showcase() {
  const {
    products,
    loading,
    error,
    refresh,
    setQuickView,
    favorites,
    toggleFavorite,
  } = useStore();
  const [category, setCategory] = useState<Selection>("shoes");
  const [motion, setMotion] = useState(true);
  const reduced = useReducedMotion();
  const collection = products
    .filter((p) =>
      category === "shoes"
        ? p.category === "shoes" || p.category === "sneakers"
        : p.category === category,
    )
    .slice(0, 8);
  return (
    <section
      className="container showroom"
      aria-label="Интерактивная коллекция STEP"
    >
      <nav className="showroom-switch" aria-label="Выбрать категорию">
        {categoryOptions.map((option) => (
          <button
            key={option.id}
            aria-label={option.label.toUpperCase()}
            aria-pressed={category === option.id}
            onClick={() => setCategory(option.id)}
          >
            <Icon name={option.icon} size={19} />
            {option.label}
          </button>
        ))}
      </nav>
      {loading ? (
        <div className="orbit-state" role="status">
          <span className="orbit-loader" />
          Собираем твою коллекцию…
        </div>
      ) : error ? (
        <div className="orbit-state">
          <p>Не удалось загрузить коллекцию</p>
          <button className="text-link" onClick={refresh}>
            Попробовать снова <Icon name="return" size={16} />
          </button>
        </div>
      ) : collection.length ? (
        <OrbitCollection
          key={category}
          products={collection}
          motion={motion}
          reduced={reduced}
          onPreview={setQuickView}
          favorites={favorites}
          onFavorite={toggleFavorite}
          onToggleMotion={() => setMotion((value) => !value)}
        />
      ) : (
        <div className="orbit-state">
          <h1>Скоро в коллекции</h1>
          <p>Вещи этой категории появятся здесь.</p>
          <Link className="text-link" to="/catalog">
            Смотреть каталог <Icon name="arrow" size={16} />
          </Link>
        </div>
      )}
    </section>
  );
}
