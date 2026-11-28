import React from "react";
import { Link } from "react-router-dom";
import { Order, OrderStatus, Product, User } from "../../domain/models";
import { categories, date, money, statuses } from "../format";
import Icon from "./Icon";
import { OrbitArtwork } from "./ProductArtwork";

export function InventoryList({
  products,
  busy,
  edit,
  stock,
  archive,
}: {
  products: Product[];
  busy: boolean;
  edit: (product: Product) => void;
  stock: (product: Product) => void;
  archive: (product: Product) => void;
}) {
  return (
    <div className="inventory-list">
      {products.map((product) => {
        const quantity = Object.values(product.stock).reduce(
          (sum, count) => sum + count,
          0,
        );
        return (
          <article className="inventory-row" key={product.id}>
            <div className="inventory-identity">
              <Link
                className="inventory-art"
                to={`/product/${product.id}`}
                aria-label={`Посмотреть ${product.name}`}
              >
                <OrbitArtwork product={product} />
              </Link>
              <div>
                <span className="eyebrow">{product.brand}</span>
                <h3>{product.name}</h3>
                <span
                  className={`status ${product.active ? "status-confirmed" : "status-cancelled"}`}
                >
                  {product.active ? "В каталоге" : "Скрыт"}
                </span>
              </div>
            </div>
            <div className="inventory-meta">
              <div>
                <span>Категория</span>
                <strong>{categories[product.category]}</strong>
              </div>
              <div>
                <span>Цена</span>
                <strong>{money(product.price)}</strong>
              </div>
              <div>
                <span>На складе</span>
                <strong className={quantity === 0 ? "inventory-empty" : ""}>
                  {quantity} шт.
                </strong>
              </div>
            </div>
            <div className="inventory-actions">
              <button
                onClick={() => stock(product)}
                aria-label={`Остатки ${product.name}`}
              >
                <Icon name="box" size={16} />
                Остатки
              </button>
              <button
                onClick={() => edit(product)}
                aria-label={`Редактировать ${product.name}`}
              >
                <Icon name="edit" size={16} />
                <span>Изменить</span>
              </button>
              {product.active && (
                <button
                  className="inventory-archive"
                  disabled={busy}
                  onClick={() => archive(product)}
                  aria-label={`Скрыть ${product.name}`}
                >
                  <Icon name="eye" size={17} />
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function AdminOrders({
  orders,
  busy,
  changeStatus,
}: {
  orders: Order[];
  busy: boolean;
  changeStatus: (id: string, status: OrderStatus) => void;
}) {
  return (
    <div className="admin-orders">
      {orders.map((order) => (
        <article className="order-card" key={order.id}>
          <div className="order-card-heading">
            <div>
              <span className="eyebrow">{date(order.createdAt)}</span>
              <strong>{order.id}</strong>
            </div>
            <span className={`status status-${order.status}`}>
              {statuses[order.status]}
            </span>
          </div>
          <div className="order-customer">
            <Icon name="user" size={18} />
            <div>
              <strong>{order.name}</strong>
              <span>{order.phone}</span>
            </div>
          </div>
          <ul className="admin-order-lines">
            {order.items.map((item) => (
              <li key={`${item.productId}-${item.size}`}>
                <span>
                  {item.name}
                  <small>
                    Размер {item.size} · {item.quantity} шт.
                  </small>
                </span>
                <strong>{money(item.price * item.quantity)}</strong>
              </li>
            ))}
          </ul>
          <div className="order-delivery">
            <Icon name="pin" size={17} />
            <span>
              {order.delivery === "pickup"
                ? "Самовывоз · по согласованию"
                : order.address}
            </span>
          </div>
          {order.comment && <p className="order-comment">{order.comment}</p>}
          <div className="order-card-bottom">
            <span>
              При получении<strong>{money(order.total)}</strong>
            </span>
            <label className="order-status-field">
              <span>Статус заказа</span>
              <select
                aria-label={`Статус ${order.id}`}
                disabled={busy}
                value={order.status}
                onChange={(e) =>
                  changeStatus(order.id, e.target.value as OrderStatus)
                }
              >
                {Object.entries(statuses).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </article>
      ))}
    </div>
  );
}

export function CustomerList({ customers }: { customers: User[] }) {
  return (
    <div className="customer-list">
      {customers.map((customer) => (
        <article className="customer-card" key={customer.id}>
          <span className="customer-avatar" aria-hidden="true">
            {customer.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="customer-identity">
            <h3>{customer.name}</h3>
            <span>{customer.email}</span>
          </div>
          <div className="customer-meta">
            <span>{customer.phone || "Телефон не указан"}</span>
            <small>С нами с {date(customer.createdAt)}</small>
          </div>
          <span
            className={`status ${customer.role === "admin" ? "status-new" : "status-cancelled"}`}
          >
            {customer.role === "admin" ? "Администратор" : "Покупатель"}
          </span>
        </article>
      ))}
    </div>
  );
}
