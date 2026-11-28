import React from "react";
import { Product } from "../../domain/models";
import { assetUrl } from "../assets";
export function ProductImage({
  product,
  className = "",
  index = 0,
}: {
  product: Pick<Product, "images" | "name">;
  className?: string;
  index?: number;
}) {
  return (
    <img
      className={className}
      src={assetUrl(
        product.images[index] ||
          product.images[0] ||
          "/media/product-placeholder.svg",
      )}
      alt={product.name}
      loading="lazy"
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.dataset.fallback) {
          img.dataset.fallback = "true";
          img.src = assetUrl("/media/product-placeholder.svg");
        }
      }}
    />
  );
}
