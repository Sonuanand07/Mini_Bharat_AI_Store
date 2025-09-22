import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Package, TrendingUp, AlertTriangle, CreditCard, Globe, MessageSquare } from 'lucide-react';
import { Store, Product, Message, MessageAction } from '../types';
import { inventoryService } from '../services/inventoryService';
import { creditService } from '../services/creditService';
import { deliveryService } from '../services/deliveryService';


interface ChatInterfaceProps {
  stores: Store[];
  products: Product[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ stores, products }) => {
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: language === 'hi' 
        ? 'नमस्ते! मैं आपका Bharat AI Assistant हूं। मैं आपकी inventory, orders, और delivery में मदद कर सकता हूं। क्या आप चाहते हैं?\n\n• स्टॉक चेक करना 📦\n• नया ऑर्डर बुक करना 🛒\n• डिलीवरी ट्रैक करना 🚚\n• credit score देखना 💳'
        : 'Hello! I\'m your Bharat AI Assistant. I can help you with inventory, orders, and delivery management. What would you like to do?\n\n• Check stock levels 📦\n• Book new orders 🛒\n• Track deliveries 🚚\n• View credit scores 💳',
      timestamp: new Date(),
      language,
      actions: [
        { label: 'Check Stock', action: 'stock check' },
        { label: 'New Order', action: 'new order' },
        { label: 'Track Delivery', action: 'delivery status' },
        { label: 'Credit Score', action: 'credit score' }
      ]
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();
    const currentProducts = inventoryService.getProducts();
    const currentStores = creditService.getStores();
    const routes = deliveryService.getRoutes();
    
    // Handle add/deduct stock commands
    const addMatch = message.match(/add (\d+) (.+)/);
    const deductMatch = message.match(/deduct (\d+) (.+)/);
    
    if (addMatch) {
      const [, quantity, productName] = addMatch;
      const product = currentProducts.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
      if (product) {
        const success = inventoryService.updateStock(product.id, parseInt(quantity), 'add');
        return success 
          ? `✅ Added ${quantity} units of ${product.name}. New stock: ${product.currentStock + parseInt(quantity)} units`
          : `❌ Failed to add stock for ${product.name}`;
      }
      return `❌ Product "${productName}" not found. Available products: ${currentProducts.map(p => p.name).join(', ')}`;
    }
    
    if (deductMatch) {
      const [, quantity, productName] = deductMatch;
      const product = currentProducts.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
      if (product) {
        const success = inventoryService.updateStock(product.id, parseInt(quantity), 'deduct');
        return success 
          ? `✅ Deducted ${quantity} units of ${product.name}. New stock: ${Math.max(0, product.currentStock - parseInt(quantity))} units`
          : `❌ Insufficient stock for ${product.name}. Current stock: ${product.currentStock}`;
      }
      return `❌ Product "${productName}" not found. Available products: ${currentProducts.map(p => p.name).join(', ')}`;
    }
    
    if (message.includes('stock') || message.includes('inventory') || message.includes('स्टॉक')) {
      const lowStockProducts = currentProducts.filter(p => p.currentStock <= p.reorderPoint);
      const expiringProducts = currentProducts.filter(p => new Date(p.expiryDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
      
      return `📦 **Current Stock Status:**\n\n${currentProducts.map(p => 
        `• ${p.name}: ${p.currentStock} units ${p.currentStock <= p.reorderPoint ? '⚠️ LOW' : '✅'}`
      ).join('\n')}\n\n${lowStockProducts.length > 0 ? `🔴 **Low Stock Alert:**\n${lowStockProducts.map(p => `• ${p.name} - Reorder needed!`).join('\n')}\n\n` : ''}${expiringProducts.length > 0 ? `⏰ **Expiry Alert:**\n${expiringProducts.map(p => `• ${p.name} expires on ${p.expiryDate}`).join('\n')}` : ''}`;
    }
    
    if (message.includes('order') || message.includes('ऑर्डर')) {
      const pendingOrders = deliveryService.getOrders().filter(o => o.status === 'pending').length;
      return language === 'hi' 
        ? `🛒 **Order Booking:**\n\nकृपया बताएं:\n• कौन सा product चाहिए?\n• कितनी quantity?\n• कौन सा store?\n\nExample: "Add 50 Tata Salt"\n\n**Current Pending Orders:** ${pendingOrders}`
        : `🛒 **Order Management:**\n\nYou can:\n• Add stock: "Add 10 Tata Salt"\n• Deduct stock: "Deduct 5 Britannia Biscuits"\n• Check specific product\n\n**Current Pending Orders:** ${pendingOrders}`;
    }
    
    if (message.includes('credit') || message.includes('score') || message.includes('क्रेडिट')) {
      const avgCreditScore = Math.round(currentStores.reduce((sum, s) => sum + s.creditScore, 0) / currentStores.length);
      const riskyStores = creditService.getRiskyStores();
      return `💳 **Credit Scores:**\n\n${currentStores.map(s => 
        `• ${s.name}: ${s.creditScore}/850 ${s.creditScore > 750 ? '✅ Excellent' : s.creditScore > 650 ? '⚠️ Good' : '🔴 Fair'}`
      ).join('\n')}\n\n**Average Score:** ${avgCreditScore}/850\n**High Risk Stores:** ${riskyStores.length}\n**Total Orders:** ${currentStores.reduce((sum, s) => sum + s.totalOrders, 0)}`;
    }
    
    if (message.includes('delivery') || message.includes('track') || message.includes('डिलीवरी')) {
      const efficiency = deliveryService.getRouteEfficiency();
      return `🚚 **Delivery Status:**\n\n• ${routes.length} active routes\n• ${efficiency.totalOrders} orders scheduled\n• ${efficiency.optimizedDistance}km total distance\n• ${Math.round(efficiency.timeSaved/60)}h ${efficiency.timeSaved%60}m time saved\n• ₹${efficiency.costSaved} cost saved\n\n**Route Status:**\n${routes.map(r => `• Route ${r.id}: ${r.status} (${r.orders.length} orders)`).join('\n')}`;
    }
    
    if (message.includes('price') || message.includes('compare') || message.includes('कीमत')) {
      return `💰 **Price Comparison:**\n\n${currentProducts.slice(0, 3).map(p => 
        `• ${p.name}:\n  Local: ₹${p.localPrice}\n  Online: ₹${p.onlinePrice}\n  ${p.localPrice < p.onlinePrice ? '✅ Local cheaper' : '🔴 Online cheaper'}`
      ).join('\n\n')}`;
    }
    
    if (message.includes('forecast') || message.includes('demand') || message.includes('मांग')) {
      return `📈 **Demand Forecast (Next 5 days):**\n\n${currentProducts.map(p => {
        const forecast = inventoryService.generateDemandForecast(p.id);
        return `• ${p.name}: ${forecast.join(' → ')} units\n  Trend: ${forecast[4] > forecast[0] ? '📈 Increasing' : '📉 Decreasing'}`;
      }
      ).join('\n\n')}`;
    }
    
    return language === 'hi' 
      ? 'मैं समझ नहीं पाया। कृपया इनमें से कोई एक option चुनें:\n\n• "stock check" - inventory देखने के लिए\n• "Add 10 Tata Salt" - stock बढ़ाने के लिए\n• "delivery status" - डिलीवरी ट्रैक करने के लिए\n• "credit score" - क्रेडिट स्कोर देखने के लिए'
      : 'I didn\'t understand that. Please try one of these options:\n\n• "stock check" - view inventory\n• "Add 10 Tata Salt" - add stock\n• "delivery status" - track deliveries\n• "credit score" - view credit scores\n• "price compare" - compare prices';
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
      language
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: generateBotResponse(inputMessage),
        timestamp: new Date(),
        language
      };

      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickAction = (action: string) => {
    setInputMessage(action);
    setTimeout(() => handleSendMessage(), 100);
  };

  const quickActions = [
    { label: language === 'hi' ? 'स्टॉक चेक 📦' : 'Stock Check 📦', action: 'stock check' },
    { label: language === 'hi' ? 'Add 10 नमक' : 'Add 10 Salt', action: 'Add 10 Tata Salt' },
    { label: language === 'hi' ? 'डिलीवरी स्टेटस 🚚' : 'Delivery Status 🚚', action: 'delivery status' },
    { label: language === 'hi' ? 'क्रेडिट स्कोर 💳' : 'Credit Score 💳', action: 'credit score' }
  ];

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-green-50">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Bot className="h-8 w-8 text-green-600" />
            <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Bharat AI Assistant</h3>
            <p className="text-sm text-green-600">Online • Ready to help</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="flex items-center space-x-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-sm transition-colors"
          >
            <Globe className="h-4 w-4" />
            <span>{language === 'en' ? 'हिंदी' : 'English'}</span>
          </button>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Package className="h-4 w-4" />
            <span>{products.length} Products</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex items-start space-x-2 max-w-xs lg:max-w-md ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${message.type === 'user' ? 'bg-blue-500' : 'bg-green-500'}`}>
                {message.type === 'user' ? (
                  <User className="h-4 w-4 text-white" />
                ) : (
                  <Bot className="h-4 w-4 text-white" />
                )}
              </div>
              <div className={`px-4 py-2 rounded-lg shadow-sm ${message.type === 'user' 
                ? 'bg-blue-500 text-white rounded-br-none' 
                : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
              }`}>
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {message.content}
                </pre>
                {message.actions && message.type === 'bot' && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {message.actions.map((action, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuickAction(action.action)}
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-full transition-colors"
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}
                <p className={`text-xs mt-1 ${message.type === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex items-start space-x-2">
              <div className="flex-shrink-0 h-8 w-8 rounded-full bg-green-500 flex items-center justify-center">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 rounded-bl-none">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-t border-gray-200 bg-white">
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleQuickAction(action.action)}
              className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex items-center space-x-2">
          <div className="flex-1 relative">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={language === 'hi' ? 'अपना संदेश टाइप करें...' : 'Type your message...'}
              className="w-full px-4 py-2 border border-gray-300 rounded-full resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows={1}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim()}
            className="p-2 bg-green-500 text-white rounded-full hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;