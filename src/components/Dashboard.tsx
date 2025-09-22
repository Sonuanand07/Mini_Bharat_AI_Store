import React from 'react';
import { TrendingUp, TrendingDown, Package, Users, AlertTriangle, CreditCard, Truck, DollarSign } from 'lucide-react';
import { Store, Product } from '../types';
import InventoryModal from './InventoryModal';
import CreditModal from './CreditModal';
import { inventoryService } from '../services/inventoryService';
import { creditService } from '../services/creditService';
import { deliveryService } from '../services/deliveryService';

interface DashboardProps {
  stores: Store[];
  products: Product[];
}

const Dashboard: React.FC<DashboardProps> = ({ stores, products }) => {
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [selectedStore, setSelectedStore] = React.useState<Store | null>(null);
  const [liveProducts, setLiveProducts] = React.useState<Product[]>(products);
  const [liveStores, setLiveStores] = React.useState<Store[]>(stores);

  React.useEffect(() => {
    const unsubscribeInventory = inventoryService.subscribe(setLiveProducts);
    const unsubscribeCredit = creditService.subscribe(setLiveStores);
    
    return () => {
      unsubscribeInventory();
      unsubscribeCredit();
    };
  }, []);

  // Calculate KPIs
  const totalStores = liveStores.length;
  const avgCreditScore = Math.round(liveStores.reduce((sum, s) => sum + s.creditScore, 0) / liveStores.length);
  const totalOrders = liveStores.reduce((sum, s) => sum + s.totalOrders, 0);
  const lowStockItems = liveProducts.filter(p => p.currentStock <= p.reorderPoint).length;
  const expiringItems = liveProducts.filter(p => {
    const expiryDate = new Date(p.expiryDate);
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return expiryDate <= nextWeek;
  }).length;

  const totalRevenue = liveStores.reduce((sum, s) => sum + s.totalOrders * 850, 0); // Estimated revenue
  const efficiency = deliveryService.getRouteEfficiency();

  const kpis = [
    {
      title: 'Total Stores',
      value: totalStores,
      change: '+12%',
      trend: 'up',
      icon: Users,
      color: 'blue'
    },
    {
      title: 'Avg Credit Score',
      value: avgCreditScore,
      change: '+5.2%',
      trend: 'up',
      icon: CreditCard,
      color: 'green'
    },
    {
      title: 'Total Orders',
      value: totalOrders.toLocaleString(),
      change: '+23%',
      trend: 'up',
      icon: Package,
      color: 'purple'
    },
    {
      title: 'Revenue (₹)',
      value: `₹${(totalRevenue / 100000).toFixed(1)}L`,
      change: '+18%',
      trend: 'up',
      icon: DollarSign,
      color: 'orange'
    }
  ];

  const alerts = [
    {
      type: 'warning',
      message: `${lowStockItems} products below reorder point`,
      action: () => {
        const lowStockProduct = liveProducts.find(p => p.currentStock <= p.reorderPoint);
        if (lowStockProduct) setSelectedProduct(lowStockProduct);
      }
    },
    {
      type: 'danger',
      message: `${expiringItems} products expiring within 7 days`,
      action: () => {
        const expiringProduct = liveProducts.find(p => {
          const expiryDate = new Date(p.expiryDate);
          const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          return expiryDate <= nextWeek;
        });
        if (expiringProduct) setSelectedProduct(expiringProduct);
      }
    },
    {
      type: 'info',
      message: `Route optimization completed - ${Math.round((efficiency.timeSaved / 60) * 100) / 100}h saved`,
      action: () => console.log('View routes')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-600">Real-time insights for your retail network</p>
        </div>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          const colorClasses = {
            blue: 'bg-blue-50 text-blue-600 border-blue-200',
            green: 'bg-green-50 text-green-600 border-green-200',
            purple: 'bg-purple-50 text-purple-600 border-purple-200',
            orange: 'bg-orange-50 text-orange-600 border-orange-200'
          };

          return (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg ${colorClasses[kpi.color as keyof typeof colorClasses]}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className={`flex items-center text-sm ${kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {kpi.trend === 'up' ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                  {kpi.change}
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-bold text-gray-900">{kpi.value}</h3>
                <p className="text-gray-600 text-sm">{kpi.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alerts */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Alerts</h3>
        <div className="space-y-3">
          {alerts.map((alert, index) => {
            const alertColors = {
              warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
              danger: 'bg-red-50 border-red-200 text-red-800',
              info: 'bg-blue-50 border-blue-200 text-blue-800'
            };

            return (
              <div key={index} className={`p-4 rounded-lg border ${alertColors[alert.type as keyof typeof alertColors]} flex items-center justify-between`}>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span>{alert.message}</span>
                </div>
                <button className="text-sm underline hover:no-underline">
                  onClick=z{alert.action}
                  View Details
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Store Performance */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Store Performance</h3>
          <div className="space-y-4">
            {liveStores.map((store) => (
              <div 
                key={store.id} 
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                onClick={() => setSelectedStore(store)}
              >
                <div>
                  <h4 className="font-medium text-gray-900">{store.name}</h4>
                  <p className="text-sm text-gray-600">{store.location}</p>
                </div>
                <div className="text-right">
                  <div className={`px-2 py-1 rounded-full text-xs ${
                    store.creditScore > 750 ? 'bg-green-100 text-green-800' :
                    store.creditScore > 650 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {store.creditScore}/850
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{store.totalOrders} orders</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Inventory Status</h3>
          <div className="space-y-4">
            {liveProducts.map((product) => {
              const isLowStock = product.currentStock <= product.reorderPoint;
              const isExpiring = new Date(product.expiryDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
              
              return (
                <div 
                  key={product.id} 
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                  onClick={() => setSelectedProduct(product)}
                >
                  <div>
                    <h4 className="font-medium text-gray-900">{product.name}</h4>
                    <p className="text-sm text-gray-600">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        isLowStock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {product.currentStock} units
                      </span>
                      {isExpiring && (
                        <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                          Expiring
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">₹{product.localPrice}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 p-6 rounded-lg text-white">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold">{totalStores}</div>
            <div className="text-green-100">Active Stores</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{liveProducts.length}</div>
            <div className="text-green-100">Products Tracked</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{totalOrders}</div>
            <div className="text-green-100">Total Orders</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">94%</div>
            <div className="text-green-100">System Uptime</div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedProduct && (
        <InventoryModal
          product={selectedProduct}
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onUpdate={() => {
            // Force re-render with updated data
            setLiveProducts([...inventoryService.getProducts()]);
          }}
        />
      )}

      {selectedStore && (
        <CreditModal
          store={selectedStore}
          isOpen={!!selectedStore}
          onClose={() => setSelectedStore(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;