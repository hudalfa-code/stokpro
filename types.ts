export interface Product {
  id: string;
  name: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStockLevel: number;
  barcode?: string; // Optional barcode field
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  date: string; // ISO String
}

export interface SalesReportData {
  date: string;
  totalSales: number;
}

export interface CategoryData {
  name: string;
  value: number;
}

export type ViewState = 'dashboard' | 'inventory' | 'sales' | 'reports';