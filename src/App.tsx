import React, { useState } from 'react';
import { Store, MessageCircle, TrendingUp, Truck, CreditCard, BarChart3, Package, Users } from 'lucide-react';
import ChatInterface from './components/ChatInterface';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import Navigation from './components/Navigation';
import { Store as StoreType, Product } from './types';
import { inventoryService } from './services/inventoryService';
import { creditService } from './services/creditService';

function App() {
  const [activeTab, setActiveTab] = useState('chat');
  const [products, setProducts] = useState<Product[]>(inventoryService.getProducts());
  const [stores, setStores] = useState<StoreType[]>(creditService.getStores());

  React.useEffect(() => {
    const unsubscribeInventory = inventoryService.subscribe(setProducts);
    const unsubscribeCredit = creditService.subscribe(setStores);
    
    return () => {
      unsubscribeInventory();
      unsubscribeCredit();
    };
  }, []);

  const navigationItems = [
    { id: 'chat', label: 'WhatsApp Chat', icon: MessageCircle },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Store className="h-8 w-8 text-green-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Bharat AI Store</h1>
                <p className="text-sm text-gray-600">Integrated Retail Intelligence System</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Users className="h-4 w-4" />
                <span>{stores.length} Stores</span>
              </div>
              <div className="flex items-center space-x-1">
                <Package className="h-4 w-4" />
                <span>{products.length} Products</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <Navigation 
        items={navigationItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'chat' && (
          <ChatInterface stores={stores} products={products} />
        )}
        {activeTab === 'dashboard' && (
          <Dashboard stores={stores} products={products} />
        )}
        {activeTab === 'analytics' && (
          <Analytics stores={stores} products={products} />
        )}
      </main>
    </div>
  );
}

export default App;