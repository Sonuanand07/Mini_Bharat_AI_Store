import React, { useState } from 'react';
import { X, Plus, Minus, Package, AlertTriangle, Calendar, DollarSign } from 'lucide-react';
import { Product } from '../types';
import { inventoryService } from '../services/inventoryService';

interface InventoryModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const InventoryModal: React.FC<InventoryModalProps> = ({ product, isOpen, onClose, onUpdate }) => {
  const [quantity, setQuantity] = useState(1);
  const [operation, setOperation] = useState<'add' | 'deduct'>('add');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    reorderPoint: product.reorderPoint,
    localPrice: product.localPrice,
    expiryDate: product.expiryDate
  });

  if (!isOpen) return null;

  const handleStockUpdate = () => {
    const success = inventoryService.updateStock(product.id, quantity, operation);
    if (success) {
      onUpdate();
      setQuantity(1);
    }
  };

  const handleSaveEdit = () => {
    inventoryService.updateProduct(product.id, editData);
    setIsEditing(false);
    onUpdate();
  };

  const isLowStock = product.currentStock <= product.reorderPoint;
  const expiryDate = new Date(product.expiryDate);
  const daysToExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isExpiring = daysToExpiry <= 7;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Package className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">{product.name}</h2>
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
          {/* Alerts */}
          {(isLowStock || isExpiring) && (
            <div className="space-y-2">
              {isLowStock && (
                <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span className="text-red-800 text-sm">Low stock alert! Below reorder point.</span>
                </div>
              )}
              {isExpiring && (
                <div className="flex items-center space-x-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <Calendar className="h-5 w-5 text-yellow-600" />
                  <span className="text-yellow-800 text-sm">
                    Expires in {daysToExpiry} day{daysToExpiry !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Product Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600">Current Stock</div>
              <div className={`text-2xl font-bold ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                {product.currentStock}
              </div>
              <div className="text-sm text-gray-500">units</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600">Reorder Point</div>
              <div className="text-2xl font-bold text-gray-900">
                {isEditing ? (
                  <input
                    type="number"
                    value={editData.reorderPoint}
                    onChange={(e) => setEditData({...editData, reorderPoint: parseInt(e.target.value)})}
                    className="w-full text-2xl font-bold bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none"
                  />
                ) : (
                  product.reorderPoint
                )}
              </div>
              <div className="text-sm text-gray-500">units</div>
            </div>
          </div>

          {/* Price Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600">Local Price</div>
              <div className="text-xl font-bold text-gray-900">
                {isEditing ? (
                  <div className="flex items-center">
                    <span className="text-xl">₹</span>
                    <input
                      type="number"
                      value={editData.localPrice}
                      onChange={(e) => setEditData({...editData, localPrice: parseFloat(e.target.value)})}
                      className="w-full text-xl font-bold bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none ml-1"
                    />
                  </div>
                ) : (
                  `₹${product.localPrice}`
                )}
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600">Online Price</div>
              <div className="text-xl font-bold text-gray-900">₹{product.onlinePrice}</div>
              <div className={`text-sm ${product.localPrice < product.onlinePrice ? 'text-green-600' : 'text-red-600'}`}>
                {product.localPrice < product.onlinePrice ? 'Cheaper locally' : 'Cheaper online'}
              </div>
            </div>
          </div>

          {/* Expiry Date */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Expiry Date</div>
            <div className="text-lg font-medium text-gray-900">
              {isEditing ? (
                <input
                  type="date"
                  value={editData.expiryDate}
                  onChange={(e) => setEditData({...editData, expiryDate: e.target.value})}
                  className="w-full text-lg font-medium bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none"
                />
              ) : (
                product.expiryDate
              )}
            </div>
            <div className={`text-sm ${isExpiring ? 'text-red-600' : 'text-gray-500'}`}>
              {daysToExpiry > 0 ? `${daysToExpiry} days remaining` : 'Expired'}
            </div>
          </div>

          {/* Stock Operations */}
          {!isEditing && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">Update Stock</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setOperation('add')}
                    className={`px-3 py-1 rounded-full text-sm ${
                      operation === 'add' 
                        ? 'bg-green-100 text-green-800 border border-green-300' 
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setOperation('deduct')}
                    className={`px-3 py-1 rounded-full text-sm ${
                      operation === 'deduct' 
                        ? 'bg-red-100 text-red-800 border border-red-300' 
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    Deduct
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 text-center py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                />
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  onClick={handleStockUpdate}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    operation === 'add'
                      ? 'bg-green-500 hover:bg-green-600 text-white'
                      : 'bg-red-500 hover:bg-red-600 text-white'
                  }`}
                >
                  {operation === 'add' ? 'Add' : 'Deduct'} {quantity} unit{quantity !== 1 ? 's' : ''}
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            {isEditing ? (
              <>
                <button
                  onClick={handleSaveEdit}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                Edit Product Details
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryModal;