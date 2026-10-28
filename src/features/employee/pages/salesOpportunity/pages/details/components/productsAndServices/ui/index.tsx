import Actions from "./components/actions";
import Table from "./components/table";
import { useEffect } from "react";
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
    actions: { setProducts, setIsDirty },
  } = useProductsAndServicesOpportunityCtx();

  const addProducts = (items: any[]) => {
    setProducts((current) => [...current, ...items]);
    setIsDirty(true);
  };

  const updateProductQuantity = (id: string | number, quantity: number) => {
    setProducts((current) =>
      current.map((p) => (p.id === id ? { ...p, quantity } : p)),
    );
    setIsDirty(true);
  };

  const updateProductSalePrice = (id: string | number, salePrice: number) => {
    setProducts((current) =>
      current.map((p) => (p.id === id ? { ...p, salePrice } : p)),
    );
    setIsDirty(true);
  };

  const updateProductDiscount = (id: string | number, discount: number) => {
    setProducts((current) =>
      current.map((p) => (p.id === id ? { ...p, discount } : p)),
    );
    setIsDirty(true);
  };

  const updateProductTax = (id: string | number, taxEnabled: boolean) => {
    setProducts((current) =>
      current.map((p) => (p.id === id ? { ...p, taxEnabled } : p)),
    );
    setIsDirty(true);
  };

  const removeProduct = (id: string | number) => {
    setProducts((current) => current.filter((p) => p.id !== id));
    setIsDirty(true);
  };

  const handleServerItemsLoaded = (serverItems: any[]) => {
    setProducts((current) => {
      const currentIds = new Set(current.map((p) => String(p.id)));
      const newOnes = serverItems.filter(
        (item) => !currentIds.has(String(item.id)),
      );
      if (newOnes.length === 0) return current;
      return [...newOnes, ...current];
    });
  };

  const handleSaved = (savedItems: any[]) => {
    setProducts(savedItems);
    setIsDirty(false);
  };

  useEffect(() => {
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
    onProductsChange?.(products);
  }, [products, onTotalChange, onProductsChange]);

  return (
    <div>
      <Actions onAdd={addProducts} />
      <Table
        data={products}
        onSaved={handleSaved}
        onServerItemsLoaded={handleServerItemsLoaded}
        onQuantityChange={updateProductQuantity}
        onSalePriceChange={updateProductSalePrice}
        onDiscountChange={updateProductDiscount}
        onTaxChange={updateProductTax}
        onRemove={removeProduct}
      />  
    </div>
  );
}
