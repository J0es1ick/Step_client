import React, { useEffect, useState } from "react";
import { errorText } from "../../application/errors";
import { AdminData, OrderStatus, Product } from "../../domain/models";
import Icon from "../components/Icon";
import { Breadcrumbs, Empty } from "../components/Layout";
import ProductEditor from "../components/ProductEditor";
import StockEditor from "../components/StockEditor";
import { money } from "../format";
import { useStore } from "../state/StoreProvider";
import {
  AdminOrders,
  CustomerList,
  InventoryList,
} from "../components/AdminPanels";
import { Link } from "react-router-dom";

export default function Admin() {
  const { shop, user, authLoading, refresh, notify } = useStore();
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("products");
  const [editor, setEditor] = useState<Product | "new" | null>(null);
  const [stockEditor, setStockEditor] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setError("");
    try {
      setData(await shop.adminData());
    } catch (e) {
      setError(errorText(e));
    }
  };
  const reloadEditor = async (id: string, stock = false) => {
    const latest = await shop.adminData();
    const product = latest.products.find((p) => p.id === id);
    if (!product) throw new Error("Товар больше не доступен.");
    setData(latest);
    if (stock) setStockEditor(product);
    else setEditor(product);
  };
  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user?.role]);
  if (authLoading)
    return (
      <div className="container page-content loading-text">
        Проверяем доступ…
      </div>
    );
  if (user?.role !== "admin")
    return (
      <div className="container page-content">
        <Empty
          icon="shield"
          title="Раздел для команды STEP"
          action={user ? "В личный кабинет" : "Войти в аккаунт"}
          to="/account"
        >
          Управлять магазином может только пользователь с ролью администратора.
        </Empty>
      </div>
    );
  const changeStatus = async (id: string, status: OrderStatus) => {
    setBusy(true);
    try {
      await shop.orderStatus(id, status);
      await load();
      await refresh();
      notify("Статус заказа обновлён");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const archive = async (product: Product) => {
    if (
      !window.confirm(
        `Скрыть «${product.name}» из каталога? История заказов сохранится.`,
      )
    )
      return;
    setBusy(true);
    try {
      await shop.archiveProduct(product.id);
      await load();
      await refresh();
      notify("Товар скрыт из каталога");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const query = search.trim().toLowerCase();
  const filteredProducts =
    data?.products.filter((p) =>
      `${p.name} ${p.brand}`.toLowerCase().includes(query),
    ) || [];
  const filteredOrders =
    data?.orders.filter((o) =>
      `${o.id} ${o.name}`.toLowerCase().includes(query),
    ) || [];
  const filteredCustomers =
    data?.customers.filter((c) =>
      `${c.name} ${c.email}`.toLowerCase().includes(query),
    ) || [];
  const resultCount =
    tab === "products"
      ? filteredProducts.length
      : tab === "orders"
        ? filteredOrders.length
        : filteredCustomers.length;
  return (
    <div className="container page-content admin-page">
      <Breadcrumbs
        items={[
          { label: "Кабинет", to: "/account" },
          { label: "Управление магазином" },
        ]}
      />
      <div className="page-heading">
        <div>
          <span className="eyebrow">STEP / WORKSPACE</span>
          <h1>Управление магазином</h1>
          <p>Коллекция, заказы и покупатели — в одном месте.</p>
        </div>
        <Link to="/" className="workspace-store-link">
          Открыть витрину <Icon name="diagonal" size={18} />
        </Link>
        <span className="admin-role">
          <Icon name="shield" size={16} />
          Администратор
        </span>
      </div>
      {error && (
        <div className="form-error" role="alert">
          {error}
          <button className="text-link" onClick={load}>
            Повторить
          </button>
        </div>
      )}
      {data ? (
        <>
          <div className="admin-stats">
            <div>
              <span>Активных товаров</span>
              <strong>{data.products.filter((p) => p.active).length}</strong>
              <Icon name="box" />
            </div>
            <div>
              <span>Новых заказов</span>
              <strong>
                {data.orders.filter((o) => o.status === "new").length}
              </strong>
              <Icon name="bag" />
            </div>
            <div>
              <span>Полученные заказы</span>
              <strong>
                {money(
                  data.orders
                    .filter((o) => o.status === "delivered")
                    .reduce((sum, o) => sum + o.total, 0),
                )}
              </strong>
              <Icon name="check" />
            </div>
            <div>
              <span>Покупателей</span>
              <strong>
                {data.customers.filter((c) => c.role === "customer").length}
              </strong>
              <Icon name="user" />
            </div>
          </div>
          <section className="workspace-panel">
            <div className="admin-toolbar">
              <div className="workspace-tabs" aria-label="Разделы управления">
                {[
                  ["products", "Товары"],
                  ["orders", "Заказы"],
                  ["customers", "Покупатели"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    className={tab === id ? "active" : ""}
                    aria-pressed={tab === id}
                    onClick={() => {
                      setTab(id);
                      setSearch("");
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {tab === "products" && (
                <button className="button" onClick={() => setEditor("new")}>
                  <Icon name="plus" size={18} />
                  Добавить товар
                </button>
              )}
            </div>
            <div className="workspace-search-row">
              <div className="admin-search">
                <Icon name="search" size={18} />
                <input
                  aria-label="Поиск в админке"
                  placeholder={
                    tab === "products"
                      ? "Поиск по названию или бренду"
                      : tab === "orders"
                        ? "Номер заказа или имя покупателя"
                        : "Имя или email"
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <span className="workspace-result-count" role="status">
                Найдено: {resultCount}
              </span>
            </div>
            <div className="workspace-results" key={tab}>
              {resultCount ? (
                tab === "products" ? (
                  <InventoryList
                    products={filteredProducts}
                    busy={busy}
                    edit={setEditor}
                    stock={setStockEditor}
                    archive={archive}
                  />
                ) : tab === "orders" ? (
                  <AdminOrders
                    orders={filteredOrders}
                    busy={busy}
                    changeStatus={changeStatus}
                  />
                ) : (
                  <CustomerList customers={filteredCustomers} />
                )
              ) : (
                <div className="workspace-empty">
                  <Icon name={tab === "orders" ? "bag" : "search"} size={32} />
                  <h2>
                    {search
                      ? "Ничего не найдено"
                      : tab === "orders"
                        ? "Заказы появятся здесь"
                        : "Пока ничего нет"}
                  </h2>
                  <p>
                    {search
                      ? "Попробуй другое название или сбрось поиск."
                      : "Здесь будет всё необходимое для работы с магазином."}
                  </p>
                  {search && (
                    <button
                      className="button button-light"
                      onClick={() => setSearch("")}
                    >
                      Сбросить поиск
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        </>
      ) : (
        !error && <p className="loading-text">Загружаем магазин…</p>
      )}
      {editor && (
        <ProductEditor
          key={editor === "new" ? "new" : `${editor.id}:${editor.version}`}
          product={editor === "new" ? null : editor}
          reload={() =>
            editor === "new" ? Promise.resolve() : reloadEditor(editor.id)
          }
          close={() => setEditor(null)}
          saved={async () => {
            setEditor(null);
            await load();
            await refresh();
            notify("Товар сохранён");
          }}
        />
      )}
      {stockEditor && (
        <StockEditor
          key={`${stockEditor.id}:${stockEditor.version}`}
          product={stockEditor}
          close={() => setStockEditor(null)}
          reload={() => reloadEditor(stockEditor.id, true)}
          saved={async () => {
            setStockEditor(null);
            await load();
            await refresh();
            notify("Остатки сохранены");
          }}
        />
      )}
    </div>
  );
}
