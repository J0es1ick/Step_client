import React, { FormEvent, useState } from "react";
import { errorText, ShopConflictError } from "../../application/errors";
import { validateStock } from "../../application/product-edits";
import { Product } from "../../domain/models";
import { useStore } from "../state/StoreProvider";
import ConflictNotice from "./ConflictNotice";
import Modal from "./Modal";
import Icon from "./Icon";

export function parseStock(value: FormDataEntryValue | null) {
  const stock = Object.fromEntries(
    String(value || "")
      .split(",")
      .map((entry) => {
        const [size, quantity, extra] = entry.trim().split(":");
        if (!size || !quantity?.trim() || extra !== undefined)
          throw new Error("Остатки указываются в формате 38:5, 39:8, 40:3");
        return [size.trim(), Number(quantity)];
      }),
  );
  validateStock(stock);
  return stock;
}
export function StockField({ stock }: { stock: Product["stock"] }) {
  const [draft, setDraft] = useState(
    Object.entries(stock)
      .map(([size, count]) => `${size}:${count}`)
      .join(", "),
  );
  const [newSize, setNewSize] = useState("");
  const [error, setError] = useState("");
  const entries = draft
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const update = (index: number, value: string) =>
    setDraft(
      entries
        .map((entry, i) =>
          i === index ? `${entry.split(":")[0]}:${value}` : entry,
        )
        .join(", "),
    );
  const addSize = () => {
    const size = newSize.trim().toUpperCase();
    if (entries.length >= 30) {
      setError("Можно добавить до 30 размеров.");
      return;
    }
    if (!size || !/^[\w .-]{1,20}$/.test(size)) {
      setError("Укажи размер: например, 42 или XL.");
      return;
    }
    if (entries.some((entry) => entry.split(":")[0].toUpperCase() === size)) {
      setError("Этот размер уже добавлен.");
      return;
    }
    setDraft([...entries, `${size}:0`].join(", "));
    setNewSize("");
    setError("");
  };
  return (
    <div className="stock-field">
      <div className="stock-field-heading">
        <strong>Количество по размерам</strong>
        <span>шт.</span>
      </div>
      <div className="stock-grid">
        {entries.map((entry, index) => {
          const [size, quantity = ""] = entry.split(":");
          return (
            <div className="stock-entry" key={`${index}-${size}`}>
              <label>
                <span>{size}</span>
                <input
                  aria-label={`Количество, размер ${size}`}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="100000"
                  step="1"
                  value={quantity}
                  onChange={(event) => update(index, event.target.value)}
                />
              </label>
              <button
                type="button"
                aria-label={`Удалить размер ${size}`}
                onClick={() =>
                  setDraft(entries.filter((_, i) => i !== index).join(", "))
                }
              >
                <Icon name="close" size={13} />
              </button>
            </div>
          );
        })}
      </div>
      <div className="stock-add">
        <input
          aria-label="Новый размер"
          placeholder="Например, 46 или XXL"
          value={newSize}
          maxLength={20}
          onChange={(event) => {
            setNewSize(event.target.value);
            setError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addSize();
            }
          }}
        />
        <button type="button" onClick={addSize}>
          <Icon name="plus" size={16} />
          Добавить
        </button>
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <details className="stock-raw">
        <summary>Ввести строкой</summary>
        <label className="field">
          Размеры и остатки
          <input
            name="stock"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <small>
            Например: 38:5, 39:8 или S:10, M:12. Ноль означает «нет в наличии».
          </small>
        </label>
      </details>
    </div>
  );
}
export default function StockEditor({
  product,
  close,
  saved,
  reload,
}: {
  product: Product;
  close: () => void;
  saved: () => void;
  reload: () => Promise<void>;
}) {
  const { shop } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setConflict(false);
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await shop.updateStock(product.id, {
        stock: parseStock(form.get("stock")),
        expectedVersion: product.version,
      });
      saved();
    } catch (e) {
      setError(errorText(e));
      setConflict(e instanceof ShopConflictError);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title={`Остатки: ${product.name}`}
      onClose={close}
      className="editor-modal stock-modal"
    >
      <div className="admin-editor">
        <div className="editor-heading">
          <span className="eyebrow">INVENTORY / СКЛАД</span>
          <h2>Остатки товара</h2>
          <p>{product.name}</p>
        </div>
        <form onSubmit={submit}>
          <StockField stock={product.stock} />
          <p className="muted small">
            Укажи фактическое количество по каждому размеру. Если товар
            изменится, попросим обновить данные.
          </p>
          {error && !conflict && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {conflict && <ConflictNotice reload={reload} />}
          <div className="editor-actions">
            <button
              type="button"
              className="button button-light"
              onClick={close}
            >
              Отмена
            </button>
            <button className="button" disabled={busy || conflict}>
              {busy ? "Сохраняем…" : "Сохранить остатки"}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
