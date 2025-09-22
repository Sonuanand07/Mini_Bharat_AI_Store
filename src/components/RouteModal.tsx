import React, { useState } from 'react';
import { X, MapPin, Truck, Clock, Package, User, Play, CheckCircle } from 'lucide-react';
import { DeliveryRoute } from '../types';
import { deliveryService } from '../services/deliveryService';

interface RouteModalProps {
  route: DeliveryRoute;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const RouteModal: React.FC<RouteModalProps> = ({ route, isOpen, onClose, onUpdate }) => {
  const [driverName, setDriverName] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  if (!isOpen) return null;

  const handleAssignDriver = () => {
    if (!driverName.trim()) return;
    
    const driverId = `driver_${Date.now()}`;
    const success = deliveryService.assignDriver(route.id, driverId, driverName);
    
    if (success) {
      setDriverName('');
      setIsAssigning(false);
      onUpdate();
    }
  };

  const handleSimulateDelivery = () => {
    deliveryService.simulateDelivery(route.id);
    onUpdate();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planned': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const orders = deliveryService.getOrders().filter(order => route.orders.includes(order.id));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Truck className="h-6 w-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Route {route.id}</h2>
              <p className="text-sm text-gray-600">Delivery Route Management</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Route Status */}
          <div className="flex items-center justify-between">
            <div className={`px-3 py-1 rounded-full border ${getStatusColor(route.status)}`}>
              {route.status.toUpperCase()}
            </div>
            <div className="text-sm text-gray-600">
              {route.orders.length} orders • {route.totalDistance}km • {Math.round(route.estimatedTime / 60)}h {route.estimatedTime % 60}m
            </div>
          </div>

          {/* Route Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <Package className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{route.orders.length}</div>
              <div className="text-sm text-gray-600">Orders</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <MapPin className="h-6 w-6 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{route.totalDistance}</div>
              <div className="text-sm text-gray-600">km</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <Clock className="h-6 w-6 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{Math.round(route.estimatedTime / 60)}</div>
              <div className="text-sm text-gray-600">hours</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <User className="h-6 w-6 text-purple-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-gray-900">
                {route.driverName || 'Unassigned'}
              </div>
              <div className="text-sm text-gray-600">Driver</div>
            </div>
          </div>

          {/* Driver Assignment */}
          {route.status === 'planned' && !route.driverName && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-blue-800">Assign Driver</span>
                <button
                  onClick={() => setIsAssigning(!isAssigning)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  {isAssigning ? 'Cancel' : 'Assign'}
                </button>
              </div>
              
              {isAssigning && (
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    placeholder="Enter driver name"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleAssignDriver}
                    disabled={!driverName.trim()}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-lg transition-colors"
                  >
                    Assign
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Simulate Delivery */}
          {route.status === 'in-progress' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-green-800">Route in Progress</span>
                  <p className="text-sm text-green-600">Driver: {route.driverName}</p>
                </div>
                <button
                  onClick={handleSimulateDelivery}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                >
                  <Play className="h-4 w-4" />
                  <span>Simulate Delivery</span>
                </button>
              </div>
            </div>
          )}

          {/* Orders List */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Orders in Route</h3>
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      order.status === 'delivered' ? 'bg-green-500' :
                      order.status === 'in-transit' ? 'bg-yellow-500' :
                      'bg-gray-400'
                    }`}></div>
                    <div>
                      <div className="font-medium text-gray-900">{order.id}</div>
                      <div className="text-sm text-gray-600">{order.deliveryAddress}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-gray-900">₹{order.totalAmount}</div>
                    <div className={`text-sm px-2 py-1 rounded-full ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                      order.status === 'in-transit' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {order.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Backhaul Information */}
          {route.backhaul && route.backhaul.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Backhaul Pickups</h3>
              <div className="space-y-3">
                {route.backhaul.map((pickup, index) => (
                  <div key={index} className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{pickup.storeName}</div>
                        <div className="text-sm text-gray-600">{pickup.items.join(', ')}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-green-600">₹{pickup.estimatedValue}</div>
                        <div className="text-sm text-gray-600">Est. Value</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-green-100 rounded-lg">
                <div className="flex items-center space-x-2 text-green-800">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm font-medium">
                    35% reduction in empty returns with backhaul optimization
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Route Efficiency */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-medium text-purple-800 mb-2">Route Efficiency</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-purple-600">Optimized Distance:</span>
                <span className="font-medium text-purple-800 ml-2">{route.totalDistance}km</span>
              </div>
              <div>
                <span className="text-purple-600">Time Saved:</span>
                <span className="font-medium text-purple-800 ml-2">45 minutes</span>
              </div>
              <div>
                <span className="text-purple-600">Fuel Saved:</span>
                <span className="font-medium text-purple-800 ml-2">₹320</span>
              </div>
              <div>
                <span className="text-purple-600">Efficiency:</span>
                <span className="font-medium text-purple-800 ml-2">92%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteModal;