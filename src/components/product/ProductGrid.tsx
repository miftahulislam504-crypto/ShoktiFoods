import type { ProductCard as Card } from "@/features/catalog/product-card";
import { ProductCard } from "./ProductCard";

interface Props {
  products: Card[];
  /** Fewer columns when a filter sidebar takes space at 1024 px and above. */
  withSidebar?: boolean;
}

const FULL = "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-5";
const NARROW = "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5";

/** 2 columns on phones, 3 from 768 px, 4 from 1024 px (1280 px beside the sidebar). */
export function ProductGrid({ products, withSidebar = false }: Props) {
  return (
    <ul className={withSidebar ? NARROW : FULL}>
      {products.map((product, index) => (
        <li key={product.id} className="reveal">
          <ProductCard product={product} priority={index < 2} />
        </li>
      ))}
    </ul>
  );
}
