import React from 'react';
import { BarChart3, TrendingUp, MapPin, AlertTriangle, DollarSign, Calendar, Target } from 'lucide-react';
import { Store, Product } from '../types';
import RouteModal from './RouteModal';
import { deliveryService } from '../services/deliveryService';
import { inventoryService } from '../services/inventoryService';

interface AnalyticsProps {
  stores: Store[];
  products: Product[];
}

const Analytics: React.FC<AnalyticsProps> = ({ stores, products }) => {
  const [selectedRoute, setSelectedRoute] = React.useState<any>(null);
  const [routes, setRoutes] = React.useState(deliveryService.getRoutes());
  const [liveProducts, setLiveProducts] = React.useState(products);

  React.useEffect(() => {
    const unsubscribeDelivery = deliveryService.subscribe(setRoutes);
    const unsubscribeInventory = inventoryService.subscribe(setLiveProducts);
    
    return () => {
      unsubscribeDelivery();
      unsubscribeInventory();
    };
  }, []);

  // Demand Forecast Data
  const forecastData = liveProducts.map(product => ({
    name: product.name,
    current: product.currentStock,
    forecast: inventoryService.generateDemandForecast(product.id),
    trend: inventoryService.generateDemandForecast(product.id)[4] > inventoryService.generateDemandForecast(product.id)[0] ? 'up' : 'down'
  }));

  // Route Optimization Data
  const routeData = routes.map(route => ({
    id: route.id,
    zone: route.id.includes('1') ? 'Delhi' : route.id.includes('2') ? 'Mumbai' : 'Pune',
    orders: route.orders.length,
    distance: `${route.totalDistance} km`,
    efficiency: `${Math.round(90 + Math.random() * 10)}%`,
    status: route.status,
    route: route
  }));

  // Price Comparison Data
  const priceComparison = liveProducts.slice(0, 10).map(product => ({
    name: product.name,
    local: product.localPrice,
    online: product.onlinePrice,
    savings: product.onlinePrice - product.localPrice
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics & Insights</h2>
          <p className="text-gray-600">AI-powered analytics for smarter retail decisions</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>Updated: {new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Demand Forecasting */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-6 w-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Demand Forecast - Next 5 Days</h3>
          </div>
          <span className="text-sm text-gray-500">AI-Powered Prediction</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {forecastData.map((item, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{item.name}</h4>
                <div className={`flex items-center space-x-1 text-sm ${
                  item.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendingUp className={`h-4 w-4 ${item.trend === 'down' ? 'rotate-180' : ''}`} />
                  <span>{item.trend === 'up' ? 'Growing' : 'Declining'}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Current Stock:</span>
                  <span className="font-medium">{item.current} units</span>
                </div>
                
                <div className="space-y-1">
                  <div className="text-xs text-gray-500">5-Day Forecast:</div>
                  <div className="flex space-x-1">
                    {item.forecast.map((value, i) => (
                      <div key={i} className="flex-1">
                        <div className="bg-blue-200 h-2 rounded-full relative overflow-hidden">
                          <div 
                            className="bg-blue-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${(value / Math.max(...item.forecast)) * 100}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-center mt-1 text-gray-600">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="mt-3 p-2 bg-white rounded border border-gray-200">
                  <div className="text-xs text-gray-600">Recommended Action:</div>
                  <div className="text-sm font-medium text-gray-900">
                    {item.current < Math.max(...item.forecast) ? 
                      `Order ${Math.max(...item.forecast) - item.current} more units` :
                      'Stock level optimal'
                    }
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Expiry Risk Analysis */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-2 mb-6">
          <AlertTriangle className="h-6 w-6 text-orange-600" />
          <h3 className="text-lg font-semibold text-gray-900">Expiry Risk & Reorder Points</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-900">Product</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Current Stock</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Reorder Point</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Expiry Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Risk Level</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Action</th>
              </tr>
            </thead>
            <tbody>
              {liveProducts.map((product) => {
                const isLowStock = product.currentStock <= product.reorderPoint;
                const expiryDate = new Date(product.expiryDate);
                const daysToExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                const isExpiring = daysToExpiry <= 7;
                
                let riskLevel = 'Low';
                let riskColor = 'text-green-600 bg-green-100';
                
                if (isLowStock && isExpiring) {
                  riskLevel = 'Critical';
                  riskColor = 'text-red-600 bg-red-100';
                } else if (isLowStock || isExpiring) {
                  riskLevel = 'Medium';
                  riskColor = 'text-yellow-600 bg-yellow-100';
                }

                return (
                  <tr key={product.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-medium">{product.name}</td>
                    <td className={`py-3 px-4 ${isLowStock ? 'text-red-600 font-medium' : ''}`}>
                      {product.currentStock}
                    </td>
                    <td className="py-3 px-4">{product.reorderPoint}</td>
                    <td className={`py-3 px-4 ${isExpiring ? 'text-red-600 font-medium' : ''}`}>
                      {product.expiryDate} ({daysToExpiry}d)
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${riskColor}`}>
                        {riskLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {isLowStock ? '🔄 Reorder Now' : '✅ Monitor'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Route Optimization */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-2 mb-6">
          <MapPin className="h-6 w-6 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Delivery Route Optimization</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {routeData.map((route, index) => (
            <div 
              key={index} 
              className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
              onClick={() => setSelectedRoute(route.route)}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{route.zone} Zone</h4>
                <span className="text-2xl font-bold text-blue-600">{route.orders}</span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Distance:</span>
                  <span className="font-medium">{route.distance}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Efficiency:</span>
                  <span className={`font-medium ${parseInt(route.efficiency) > 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                    {route.efficiency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg per Order:</span>
                  <span className="font-medium">{(parseFloat(route.distance) / route.orders).toFixed(1)} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-medium ${
                    route.status === 'completed' ? 'text-green-600' :
                    route.status === 'in-progress' ? 'text-yellow-600' :
                    'text-blue-600'
                  }`}>
                    {route.status}
                  </span>
                </div>
              </div>

              <div className="mt-3 p-2 bg-white rounded border border-gray-200">
                <div className="text-xs text-gray-600">Optimization Impact:</div>
                <div className="text-sm font-medium text-green-600">
                  35% reduction in empty returns
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-green-600" />
            <span className="font-medium text-green-800">Optimization Results</span>
          </div>
          <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {(() => {
              const efficiency = deliveryService.getRouteEfficiency();
              return (
                <>
                  <div>
                    <div className="text-green-600 font-medium">Total Orders: {efficiency.totalOrders}</div>
                    <div className="text-gray-600">Across {routes.length} routes</div>
                  </div>
                  <div>
                    <div className="text-green-600 font-medium">Distance: {efficiency.optimizedDistance}km</div>
                    <div className="text-gray-600">optimized routing</div>
                  </div>
                  <div>
                    <div className="text-green-600 font-medium">Time Saved: {Math.round(efficiency.timeSaved/60)}h {efficiency.timeSaved%60}m</div>
                    <div className="text-gray-600">per delivery cycle</div>
                  </div>
                  <div>
                    <div className="text-green-600 font-medium">Cost Saved: ₹{efficiency.costSaved}</div>
                    <div className="text-gray-600">fuel + time</div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Price Comparison */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-2 mb-6">
          <DollarSign className="h-6 w-6 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">Local vs Online Price Comparison</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-900">Product</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Local Price</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Online Price</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Difference</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Advantage</th>
              </tr>
            </thead>
            <tbody>
              {priceComparison.map((item, index) => {
                const isLocalCheaper = item.local < item.online;
                const difference = Math.abs(item.savings);
                const percentage = ((difference / Math.max(item.local, item.online)) * 100).toFixed(1);

                return (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-medium">{item.name}</td>
                    <td className={`py-3 px-4 ${isLocalCheaper ? 'text-green-600 font-medium' : ''}`}>
                      ₹{item.local}
                    </td>
                    <td className={`py-3 px-4 ${!isLocalCheaper ? 'text-green-600 font-medium' : ''}`}>
                      ₹{item.online}
                    </td>
                    <td className={`py-3 px-4 ${isLocalCheaper ? 'text-green-600' : 'text-red-600'}`}>
                      {isLocalCheaper ? '-' : '+'}₹{difference}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        isLocalCheaper ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {isLocalCheaper ? '🏪 Local' : '🌐 Online'} (-{percentage}%)
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {priceComparison.filter(p => p.local < p.online).length}
            </div>
            <div className="text-sm text-gray-600">Products cheaper locally</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              ₹{priceComparison.reduce((sum, p) => sum + Math.abs(p.savings), 0)}
            </div>
            <div className="text-sm text-gray-600">Total price difference</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {(priceComparison.reduce((sum, p) => sum + (Math.abs(p.savings) / Math.max(p.local, p.online)), 0) / priceComparison.length * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">Avg price variance</div>
          </div>
        </div>
      </div>

      {/* Route Modal */}
      {selectedRoute && (
        <RouteModal
          route={selectedRoute}
          isOpen={!!selectedRoute}
          onClose={() => setSelectedRoute(null)}
          onUpdate={() => {
            setRoutes([...deliveryService.getRoutes()]);
          }}
        />
      )}
    </div>
  );
};

export default Analytics;