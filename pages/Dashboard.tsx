import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { DollarSign, Package, AlertTriangle, TrendingUp } from 'lucide-react';
import { StatsCard } from '../components/StatsCard';

export const Dashboard: React.FC = () => {
  const { products, sales } = useApp();

  // Calculations
  const totalRevenue = sales.reduce((acc, sale) => acc + sale.totalPrice, 0);
  const totalStock = products.reduce((acc, prod) => acc + prod.stock, 0);
  const lowStockCount = products.filter(p => p.stock <= p.minStockLevel).length;
  const totalSalesCount = sales.length;

  // Chart Data Preparation
  const categoryData = products.reduce((acc, prod) => {
    const existing = acc.find(c => c.name === prod.category);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: prod.category, value: 1 });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const salesByDate = sales.slice(0, 7).reverse().map(sale => ({
    date: new Date(sale.date).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }),
    amount: sale.totalPrice
  }));
  
  // Aggregate sales by date if multiple sales on same day
  const aggregatedSales = Object.values(salesByDate.reduce((acc, curr) => {
    if (!acc[curr.date]) acc[curr.date] = { date: curr.date, amount: 0 };
    acc[curr.date].amount += curr.amount;
    return acc;
  }, {} as Record<string, { date: string, amount: number }>));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800">Genel Bakış</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Toplam Ciro" 
          value={`₺${totalRevenue.toLocaleString('tr-TR')}`} 
          icon={DollarSign} 
          colorClass="bg-green-500"
          trend="+12% Geçen haftaya göre"
          trendUp={true}
        />
        <StatsCard 
          title="Toplam Stok" 
          value={totalStock} 
          icon={Package} 
          colorClass="bg-blue-500" 
        />
        <StatsCard 
          title="Kritik Stok" 
          value={lowStockCount} 
          icon={AlertTriangle} 
          colorClass="bg-red-500"
          trend={lowStockCount > 0 ? "Stok yenileme gerekiyor" : "Durum normal"}
          trendUp={lowStockCount === 0}
        />
        <StatsCard 
          title="Toplam Satış Adedi" 
          value={totalSalesCount} 
          icon={TrendingUp} 
          colorClass="bg-purple-500" 
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Son Satış Grafiği</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={aggregatedSales}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => `₺${value}`} />
                <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Kategori Dağılımı</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Critical Stock Alert Table */}
      {lowStockCount > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
          <div className="bg-red-50 px-6 py-4 border-b border-red-100 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-red-800">Kritik Stok Uyarıları</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase">
                <tr>
                  <th className="px-6 py-3">Ürün Adı</th>
                  <th className="px-6 py-3">Mevcut Stok</th>
                  <th className="px-6 py-3">Min. Seviye</th>
                  <th className="px-6 py-3">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.filter(p => p.stock <= p.minStockLevel).map(product => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{product.name}</td>
                    <td className="px-6 py-4 text-red-600 font-bold">{product.stock}</td>
                    <td className="px-6 py-4 text-gray-500">{product.minStockLevel}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Acil Sipariş
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};