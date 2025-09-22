import { Product } from '../types';

class InventoryService {
  private products: Product[] = [];
  private listeners: ((products: Product[]) => void)[] = [];

  constructor() {
    this.loadInitialData();
    this.startExpiryMonitoring();
  }

  private loadInitialData() {
    this.products = [
      {
        id: '1',
        name: 'Tata Salt',
        category: 'Groceries',
        currentStock: 45,
        reorderPoint: 20,
        expiryDate: '2025-12-31',
        localPrice: 22,
        onlinePrice: 25,
        demandForecast: [50, 55, 48, 62, 58],
        supplier: 'Tata Consumer Products',
        lastUpdated: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Britannia Good Day Biscuits',
        category: 'Snacks',
        currentStock: 12,
        reorderPoint: 25,
        expiryDate: '2024-03-15',
        localPrice: 35,
        onlinePrice: 32,
        demandForecast: [40, 45, 42, 38, 44],
        supplier: 'Britannia Industries',
        lastUpdated: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Amul Milk 1L',
        category: 'Dairy',
        currentStock: 8,
        reorderPoint: 15,
        expiryDate: '2024-01-20',
        localPrice: 62,
        onlinePrice: 65,
        demandForecast: [75, 80, 72, 85, 78],
        supplier: 'Amul Dairy',
        lastUpdated: new Date().toISOString()
      }
    ];
    this.notifyListeners();
  }

  subscribe(listener: (products: Product[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.products]));
  }

  getProducts(): Product[] {
    return [...this.products];
  }

  getProduct(id: string): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  updateStock(productId: string, quantity: number, operation: 'add' | 'deduct'): boolean {
    const product = this.products.find(p => p.id === productId);
    if (!product) return false;

    const newStock = operation === 'add' 
      ? product.currentStock + quantity 
      : product.currentStock - quantity;

    if (newStock < 0) return false;

    product.currentStock = newStock;
    product.lastUpdated = new Date().toISOString();
    
    this.notifyListeners();
    this.checkAlerts(product);
    return true;
  }

  addProduct(product: Omit<Product, 'id' | 'lastUpdated'>): Product {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      lastUpdated: new Date().toISOString()
    };
    
    this.products.push(newProduct);
    this.notifyListeners();
    return newProduct;
  }

  updateProduct(id: string, updates: Partial<Product>): boolean {
    const productIndex = this.products.findIndex(p => p.id === id);
    if (productIndex === -1) return false;

    this.products[productIndex] = {
      ...this.products[productIndex],
      ...updates,
      lastUpdated: new Date().toISOString()
    };
    
    this.notifyListeners();
    return true;
  }

  private checkAlerts(product: Product) {
    const alerts = [];
    
    // Low stock alert
    if (product.currentStock <= product.reorderPoint) {
      alerts.push({
        type: 'low_stock',
        product: product.name,
        currentStock: product.currentStock,
        reorderPoint: product.reorderPoint
      });
    }

    // Expiry alert
    const expiryDate = new Date(product.expiryDate);
    const daysToExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    
    if (daysToExpiry <= 7 && daysToExpiry > 0) {
      alerts.push({
        type: 'expiry_warning',
        product: product.name,
        daysToExpiry
      });
    }

    // Trigger alerts (could be sent to chat or notification system)
    alerts.forEach(alert => this.triggerAlert(alert));
  }

  private triggerAlert(alert: any) {
    // This would integrate with the chat system or notification service
    console.log('Alert triggered:', alert);
  }

  getLowStockProducts(): Product[] {
    return this.products.filter(p => p.currentStock <= p.reorderPoint);
  }

  getExpiringProducts(days: number = 7): Product[] {
    const cutoffDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    return this.products.filter(p => new Date(p.expiryDate) <= cutoffDate);
  }

  private startExpiryMonitoring() {
    // Check for expiring products every hour
    setInterval(() => {
      const expiringProducts = this.getExpiringProducts();
      expiringProducts.forEach(product => this.checkAlerts(product));
    }, 60 * 60 * 1000);
  }

  generateDemandForecast(productId: string): number[] {
    const product = this.getProduct(productId);
    if (!product) return [];

    // Simple forecasting algorithm based on historical data and trends
    const basedemand = product.demandForecast[product.demandForecast.length - 1];
    const trend = this.calculateTrend(product.demandForecast);
    
    return Array.from({ length: 5 }, (_, i) => 
      Math.max(0, Math.round(basedemand + (trend * (i + 1)) + (Math.random() - 0.5) * 5))
    );
  }

  private calculateTrend(data: number[]): number {
    if (data.length < 2) return 0;
    
    const n = data.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = data.reduce((sum, val) => sum + val, 0);
    const sumXY = data.reduce((sum, val, i) => sum + (i * val), 0);
    const sumX2 = data.reduce((sum, _, i) => sum + (i * i), 0);
    
    return (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  }
}

export const inventoryService = new InventoryService();