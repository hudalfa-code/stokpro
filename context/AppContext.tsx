import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Sale } from '../types';

interface AppContextType {
  products: Product[];
  sales: Sale[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updatedProduct: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addSale: (sale: Omit<Sale, 'id' | 'date' | 'productName'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial Mock Data
const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Kablosuz Mouse', category: 'Elektronik', buyPrice: 150, sellPrice: 300, stock: 45, minStockLevel: 10, barcode: '869000000001' },
  { id: '2', name: 'Mekanik Klavye', category: 'Elektronik', buyPrice: 800, sellPrice: 1500, stock: 8, minStockLevel: 5, barcode: '869000000002' },
  { id: '3', name: 'Laptop Standı', category: 'Aksesuar', buyPrice: 200, sellPrice: 450, stock: 20, minStockLevel: 5, barcode: '869000000003' },
  { id: '4', name: 'USB-C Kablo', category: 'Aksesuar', buyPrice: 50, sellPrice: 120, stock: 100, minStockLevel: 20, barcode: '869000000004' },
  { id: '5', name: 'Ofis Sandalyesi', category: 'Mobilya', buyPrice: 2000, sellPrice: 3500, stock: 3, minStockLevel: 5, barcode: '869000000005' },
];

const INITIAL_SALES: Sale[] = [
  { id: '101', productId: '1', productName: 'Kablosuz Mouse', quantity: 2, totalPrice: 600, date: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: '102', productId: '3', productName: 'Laptop Standı', quantity: 1, totalPrice: 450, date: new Date(Date.now() - 86400000).toISOString() },
  { id: '103', productId: '4', productName: 'USB-C Kablo', quantity: 5, totalPrice: 600, date: new Date().toISOString() },
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('sales');
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sales', JSON.stringify(sales));
  }, [sales]);

  const addProduct = (product: Product) => {
    setProducts(prev => [...prev, product]);
  };

  const updateProduct = (id: string, updated: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updated } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addSale = (saleData: Omit<Sale, 'id' | 'date' | 'productName'>) => {
    const product = products.find(p => p.id === saleData.productId);
    if (!product) throw new Error("Ürün bulunamadı");
    if (product.stock < saleData.quantity) throw new Error("Yetersiz stok");

    const newSale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      productName: product.name,
      productId: saleData.productId,
      quantity: saleData.quantity,
      totalPrice: saleData.totalPrice
    };

    // Update stock
    updateProduct(product.id, { stock: product.stock - saleData.quantity });
    
    // Add sale
    setSales(prev => [newSale, ...prev]);
  };

  return (
    <AppContext.Provider value={{ products, sales, addProduct, updateProduct, deleteProduct, addSale }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};