import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { errorText } from "../../application/errors";
import { useStore } from "../state/StoreProvider";

export function DemoAccess() {
  const { shop, signIn, notify, resetDemo } = useStore();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const enter = async (role: "customer" | "admin") => {
    if (!shop.preview) return;
    setBusy(true);
    try {
      await signIn(await shop.preview.enter(role));
      navigate(role === "admin" ? "/admin" : "/account");
    } catch (error) {
      notify(errorText(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="demo-access">
      <p>
        Учебный магазин. Заказы и изменения сохраняются только в этом браузере.
        Вход без пароля.
      </p>
      <button
        className="button full-width"
        disabled={busy}
        onClick={() => enter("customer")}
      >
        Я покупатель ↗
      </button>
      <button
        className="button button-outline full-width"
        disabled={busy}
        onClick={() => enter("admin")}
      >
        Посмотреть админку ↗
      </button>
      <button
        className="demo-reset"
        disabled={busy}
        onClick={async () => {
          if (
            !window.confirm(
              "Вернуть исходные товары и очистить заказы, корзину и избранное в демо?",
            )
          )
            return;
          setBusy(true);
          try {
            await resetDemo();
            navigate("/");
          } catch (e) {
            notify(errorText(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        Сбросить демо
      </button>
    </div>
  );
}
