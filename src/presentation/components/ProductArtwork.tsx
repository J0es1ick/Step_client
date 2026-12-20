import React, { useState } from "react";
import { Product } from "../../domain/models";
import { assetUrl } from "../assets";
import { ProductImage } from "./ProductImage";

// Cutouts are only used with the original demo photos. An edited/new product uses its own image.
const demoArtwork: Record<
  string,
  { source: string; cell: number; footwear?: boolean }
> = {
  "city-white": {
    source: "photo-1600269452121-4f2416e55c28",
    cell: 0,
    footwear: true,
  },
  "terra-walk": {
    source: "photo-1549298916-b41d501d3772",
    cell: 1,
    footwear: true,
  },
  "cloud-run": {
    source: "photo-1542291026-7eec264c27ff",
    cell: 2,
    footwear: true,
  },
  "weekend-hoodie": { source: "photo-1556821840-3a63f95609a7", cell: 3 },
  "essential-tee": { source: "photo-1521572163474-6864f9cf17ab", cell: 4 },
  "daily-pack": { source: "photo-1553062407-98eeb64c6a62", cell: 5 },
  "retro-court": {
    source: "photo-1600185365483-26d7a4cc7519",
    cell: 3,
    footwear: true,
  },
};
export function hasProductArtwork(product: Product) {
  if (product.images.length !== 1) return false;
  return product.id === "sage-runner"
    ? product.images[0] === "/media/step-hero.png"
    : !!demoArtwork[product.id] &&
        product.images[0]?.startsWith(
          `https://images.unsplash.com/${demoArtwork[product.id].source}?`,
        );
}
export function artworkSheet(product: Product, alternate = false) {
  if (!demoArtwork[product.id]?.footwear)
    return "/media/step-orbit-collection.png";
  return alternate
    ? "/media/step-footwear-top.png"
    : "/media/step-footwear.png";
}
export function OrbitArtwork({
  product,
  alternate = false,
}: {
  product: Product;
  alternate?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const artwork = demoArtwork[product.id];
  const useArtwork = !failed && hasProductArtwork(product);
  if (useArtwork && product.id === "sage-runner")
    return (
      <img
        className="orbit-cutout"
        src={assetUrl("/media/step-runner.png")}
        alt=""
        draggable={false}
        onError={() => setFailed(true)}
      />
    );
  if (useArtwork && artwork)
    return (
      <span
        className={`orbit-cutout orbit-sprite ${artwork.footwear ? "footwear" : "sprite"}-${artwork.cell}${alternate ? " alternate" : ""}`}
        role="img"
        aria-label={product.name}
      >
        <img
          src={assetUrl(artworkSheet(product, alternate))}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
        />
      </span>
    );
  return (
    <ProductImage product={product} className="orbit-cutout orbit-photo" />
  );
}
