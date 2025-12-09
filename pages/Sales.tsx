import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingCart, Plus, Search, Calendar, ChevronDown, ScanBarcode } from 'lucide-react';

export const Sales: React.FC = () => {
  const { products, sales, addSale } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // New Sale Form State
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const barcodeRef = useRef<HTMLInputElement>(null);

  const selectedProduct = useMemo(() => 
    products.find(p => p.id === selectedProductId), 
  [products, selectedProductId]);

  const totalSaleAmount = useMemo(() => {
    return selectedProduct ? selectedProduct.sellPrice * quantity : 0;
  }, [selectedProduct, quantity]);

  // Focus barcode input when modal opens
  useEffect(() => {
    if (isModalOpen && barcodeRef.current) {
      setTimeout(() => {
        barcodeRef.current?.focus();
      }, 100);
    }
  }, [isModalOpen]);

  const handleBarcodeScan = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent form submit
      const scannedBarcode = barcodeInput.trim();
      
      if (!scannedBarcode) return;

      const foundProduct = products.find(p => p.barcode === scannedBarcode);

      if (foundProduct) {
        if (foundProduct.stock > 0) {
           setSelectedProductId(foundProduct.id);
           // If the same product is scanned again, maybe increment quantity? 
           // For now, let's just select it to be safe and clear any errors.
           setError('');
           setBarcodeInput(''); // Clear input for next scan if needed, or keep it.
        } else {
           setError(`'${foundProduct.name}' stokta yok!`);
           setBarcodeInput('');
        }
      } else {
        setError('Barkod bulunamadı!');
        setBarcodeInput('');
      }
    }
  };

  const handleSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedProduct) {
      setError('Lütfen bir ürün seçin');
      return;
    }

    try {
      addSale({
        productId: selectedProduct.id,
        quantity,
        totalPrice: totalSaleAmount
      });
      setIsModalOpen(false);
      setSelectedProductId('');
      setQuantity(1);
      setBarcodeInput('');
    } catch (err: any) {
      setError(err.message || 'Satış işlemi başarısız');
    }
  };

  const filteredSales = sales.filter(s => 
    s.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.id.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Satış İşlemleri</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Yeni Satış Yap
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text"
              placeholder="Satış ID veya Ürün Adı ara..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Tarih</th>
                <th className="px-6 py-4">Ürün</th>
                <th className="px-6 py-4 text-center">Adet</th>
                <th className="px-6 py-4 text-right">Birim Fiyat</th>
                <th className="px-6 py-4 text-right">Toplam Tutar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    Henüz satış kaydı yok.
                  </td>
                </tr>
              ) : (
                filteredSales.map(sale => (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-500">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(sale.date).toLocaleString('tr-TR')}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{sale.productName}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded-md text-xs font-semibold">
                        x{sale.quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-500">
                      ₺{(sale.totalPrice / sale.quantity).toLocaleString('tr-TR')}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-green-600">
                      ₺{sale.totalPrice.toLocaleString('tr-TR')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Sale Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
             <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-green-50">
              <h3 className="font-bold text-lg text-green-900 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Satış Oluştur
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSaleSubmit} className="p-6 space-y-5">
              {error && (
                <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm border border-red-100">
                  {error}
                </div>
              )}
              
              {/* Barcode Scanner Input */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">Hızlı Barkod Okut</label>
                <div className="relative">
                  <ScanBarcode className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input
                    ref={barcodeRef}
                    type="text"
                    placeholder="Okutmak için buraya tıklayın..."
                    className="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none font-mono"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    onKeyDown={handleBarcodeScan}
                    autoComplete="off"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Barkodu okuttuktan sonra 'Enter' tuşuna basın.</p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Ürün Seçin</label>
                <div className="relative">
                  <select 
                    required
                    className="w-full appearance-none px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                  >
                    <option value="">-- Ürün Seçiniz --</option>
                    {products.filter(p => p.stock > 0).map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Stok: {p.stock} - ₺{p.sellPrice}) {p.barcode ? `[${p.barcode}]` : ''}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adet</label>
                <input 
                  required
                  type="number"
                  min="1"
                  max={selectedProduct?.stock}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                />
                {selectedProduct && (
                  <p className="text-xs text-gray-500 mt-1 text-right">Maksimum: {selectedProduct.stock}</p>
                )}
              </div>

              <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center border border-gray-100">
                <span className="text-gray-600 font-medium">Toplam Tutar:</span>
                <span className="text-2xl font-bold text-green-600">
                  ₺{totalSaleAmount.toLocaleString('tr-TR')}
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  İptal
                </button>
                <button 
                  type="submit"
                  disabled={!selectedProduct || quantity < 1}
                  className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Satışı Tamamla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};