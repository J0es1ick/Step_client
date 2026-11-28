import React, { useState } from "react";
import { Product } from "../../domain/models";
import { assetUrl } from "../assets";
import { ProductImage } from "./ProductImage";

// Cutouts are only used with the original demo photos. An edited/new product uses its own image.
const demoArtwork: Record<string, { source: string; cell: number }> = {
  "city-white": { source: "photo-1600269452121-4f2416e55c28", cell: 0 },
  "terra-walk": { source: "photo-1549298916-b41d501d3772", cell: 1 },
  "cloud-run": { source: "photo-1542291026-7eec264c27ff", cell: 2 },
  "weekend-hoodie": { source: "photo-1556821840-3a63f95609a7", cell: 3 },
  "essential-tee": { source: "photo-1521572163474-6864f9cf17ab", cell: 4 },
  "daily-pack": { source: "photo-1553062407-98eeb64c6a62", cell: 5 },
  "retro-court": { source: "photo-1600185365483-26d7a4cc7519", cell: 0 },
};
export function hasProductArtwork(product: Product) {
  return product.id === "sage-runner"
    ? product.images[0] === "/media/step-hero.png"
    : !!demoArtwork[product.id] &&
        product.images[0]?.includes(demoArtwork[product.id].source);
}
export function OrbitArtwork({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  const artwork = demoArtwork[product.id];
  if (
    !failed &&
    product.id === "sage-runner" &&
    product.images[0] === "/media/step-hero.png"
  )
    return (
      <img
        className="orbit-cutout"
        src={assetUrl("/media/step-floating.png")}
        alt=""
        draggable={false}
        onError={() => setFailed(true)}
      />
    );
  if (!failed && artwork && product.images[0]?.includes(artwork.source))
    return (
      <span
        className={`orbit-cutout orbit-sprite sprite-${artwork.cell}`}
        role="img"
        aria-label={product.name}
      >
        <img
          src={assetUrl("/media/step-orbit-collection.png")}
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
