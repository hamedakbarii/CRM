import Actions from "./components/actions";
import Table from "./components/table";
import { useState } from "react";

export default function ProductsAndServicesOpportunity() {
  const [products, setProducts] = useState<any[]>([]);

  const addProducts = (items: any[]) => {
    setProducts((current) => [...current, ...items]);
  };

  const updateProductQuantity = (id: string | number, quantity: number) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, quantity } : product,
      ),
    );
  };

  const updateProductSalePrice = (id: string | number, salePrice: number) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, salePrice } : product,
      ),
    );
  };

  const updateProductDiscount = (id: string | number, discount: number) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, discount } : product,
      ),
    );
  };

  const updateProductTax = (id: string | number, taxEnabled: boolean) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, taxEnabled } : product,
      ),
    );
  };

  const removeProduct = (id: string | number) => {
    setProducts((current) => current.filter((product) => product.id !== id));
  };

  return (
    <div>
      <Actions onAdd={addProducts} />
      <Table
        data={products}
        onQuantityChange={updateProductQuantity}
        onSalePriceChange={updateProductSalePrice}
        onDiscountChange={updateProductDiscount}
        onTaxChange={updateProductTax}
        onRemove={removeProduct}
      />
    </div>
  );
}
