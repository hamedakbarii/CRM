import Actions from "./components/actions";
import Table from "./components/table";
import { useEffect, useRef } from "react";
import { useProductsAndServicesOpportunityCtx } from "./context/hooks";

export default function ProductsAndServicesOpportunity({
  onTotalChange,
  onProductsChange,
}: {
  onTotalChange?: (total: number) => void;
  onProductsChange?: (products: any[]) => void;
}) {
  const {
    states: { products },
    actions: { setProducts },
  } = useProductsAndServicesOpportunityCtx();

  const hasChangedRef = useRef(false);

  const addProducts = (items: any[]) => {
    hasChangedRef.current = true;
    setProducts((current) => [...current, ...items]);
  };

  const updateProductQuantity = (id: string | number, quantity: number) => {
    hasChangedRef.current = true;
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, quantity } : product,
      ),
    );
  };

  const updateProductSalePrice = (id: string | number, salePrice: number) => {
    hasChangedRef.current = true;
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, salePrice } : product,
      ),
    );
  };

  const updateProductDiscount = (id: string | number, discount: number) => {
    hasChangedRef.current = true;
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, discount } : product,
      ),
    );
  };

  const updateProductTax = (id: string | number, taxEnabled: boolean) => {
    hasChangedRef.current = true;
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, taxEnabled } : product,
      ),
    );
  };

  const removeProduct = (id: string | number) => {
    hasChangedRef.current = true;
    setProducts((current) => current.filter((product) => product.id !== id));
  };

  useEffect(() => {
    if (!hasChangedRef.current) return;

    const total = products.reduce((sum, product) => {
      const basePrice =
        (Number(product.salePrice) || 0) * (Number(product.quantity) || 0);
      const afterDiscount = Math.max(
        0,
        basePrice - (Number(product.discount) || 0),
      );
      const tax = product.taxEnabled
        ? (afterDiscount * (Number(product.valueAddedPercent) || 0)) / 100
        : 0;

      return sum + afterDiscount + tax;
    }, 0);

    onTotalChange?.(total);
  }, [onTotalChange, products]);

  return (
    <div>
      <Actions onAdd={addProducts} />
      <Table
        data={products}
        onSaved={setProducts}
        onProductsChange={onProductsChange}
        onQuantityChange={updateProductQuantity}
        onSalePriceChange={updateProductSalePrice}
        onDiscountChange={updateProductDiscount}
        onTaxChange={updateProductTax}
        onRemove={removeProduct}
      />
    </div>
  );
}
