interface Inventory {
  id: number;
  materialName: string;
  mainUnitTypeName: string;
  subUnitTypeName: string;
  materialUnitTypeId: number;
  materialGroupId: number;
  materialId: number;
  warehouseId: number;
  orderLimit: number;
  inventoryCount: number;
  salePrice: number;
  expireDates: string;
}

export { Inventory };
