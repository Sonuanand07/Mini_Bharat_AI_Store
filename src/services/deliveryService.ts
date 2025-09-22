import { Order, DeliveryRoute, BackhaulPickup } from '../types';

class DeliveryService {
  private orders: Order[] = [];
  private routes: DeliveryRoute[] = [];
  private listeners: ((routes: DeliveryRoute[]) => void)[] = [];

  constructor() {
    this.loadInitialData();
    this.startRouteOptimization();
  }

  private loadInitialData() {
    // Generate mock orders
    this.orders = this.generateMockOrders();
    this.optimizeRoutes();
  }

  private generateMockOrders(): Order[] {
    const mockOrders: Order[] = [];
    const storeIds = ['1', '2', '3', '4', '5'];
    const addresses = [
      'Delhi, Karol Bagh',
      'Mumbai, Andheri',
      'Ahmedabad, Maninagar',
      'Bangalore, Whitefield',
      'Pune, Kothrud'
    ];

    for (let i = 0; i < 10; i++) {
      const storeId = storeIds[Math.floor(Math.random() * storeIds.length)];
      const order: Order = {
        id: `order_${i + 1}`,
        storeId,
        items: [
          {
            productId: '1',
            productName: 'Tata Salt',
            quantity: Math.floor(Math.random() * 10) + 1,
            price: 22
          },
          {
            productId: '2',
            productName: 'Britannia Biscuits',
            quantity: Math.floor(Math.random() * 5) + 1,
            price: 35
          }
        ],
        status: ['pending', 'confirmed', 'in-transit'][Math.floor(Math.random() * 3)] as any,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        deliveryAddress: addresses[Math.floor(Math.random() * addresses.length)],
        totalAmount: Math.floor(Math.random() * 2000) + 500
      };
      mockOrders.push(order);
    }

    return mockOrders;
  }

  subscribe(listener: (routes: DeliveryRoute[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.routes]));
  }

  getOrders(): Order[] {
    return [...this.orders];
  }

  getRoutes(): DeliveryRoute[] {
    return [...this.routes];
  }

  createOrder(order: Omit<Order, 'id' | 'createdAt'>): Order {
    const newOrder: Order = {
      ...order,
      id: `order_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    this.orders.push(newOrder);
    this.optimizeRoutes();
    return newOrder;
  }

  updateOrderStatus(orderId: string, status: Order['status']): boolean {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return false;
    
    order.status = status;
    
    if (status === 'delivered') {
      order.actualDelivery = new Date().toISOString();
    }
    
    this.optimizeRoutes();
    return true;
  }

  assignDriver(routeId: string, driverId: string, driverName: string): boolean {
    const route = this.routes.find(r => r.id === routeId);
    if (!route) return false;
    
    route.driverId = driverId;
    route.driverName = driverName;
    route.status = 'in-progress';
    
    // Update order statuses
    route.orders.forEach(orderId => {
      this.updateOrderStatus(orderId, 'in-transit');
    });
    
    this.notifyListeners();
    return true;
  }

  optimizeRoutes(): void {
    const pendingOrders = this.orders.filter(o => o.status === 'pending' || o.status === 'confirmed');
    
    // Group orders by geographic zones
    const zones = this.groupOrdersByZone(pendingOrders);
    
    this.routes = [];
    let routeId = 1;
    
    Object.entries(zones).forEach(([zone, orders]) => {
      if (orders.length === 0) return;
      
      // Create route for this zone
      const route: DeliveryRoute = {
        id: `route_${routeId++}`,
        driverId: '',
        driverName: '',
        orders: orders.map(o => o.id),
        status: 'planned',
        totalDistance: this.calculateRouteDistance(orders),
        estimatedTime: this.calculateEstimatedTime(orders),
        backhaul: this.planBackhaul(zone, orders)
      };
      
      this.routes.push(route);
    });
    
    this.notifyListeners();
  }

  private groupOrdersByZone(orders: Order[]): Record<string, Order[]> {
    const zones: Record<string, Order[]> = {
      'Delhi': [],
      'Mumbai': [],
      'Pune': [],
      'Bangalore': [],
      'Ahmedabad': []
    };
    
    orders.forEach(order => {
      const zone = this.getZoneFromAddress(order.deliveryAddress);
      if (zones[zone]) {
        zones[zone].push(order);
      }
    });
    
    return zones;
  }

  private getZoneFromAddress(address: string): string {
    if (address.includes('Delhi')) return 'Delhi';
    if (address.includes('Mumbai')) return 'Mumbai';
    if (address.includes('Pune')) return 'Pune';
    if (address.includes('Bangalore')) return 'Bangalore';
    if (address.includes('Ahmedabad')) return 'Ahmedabad';
    return 'Delhi'; // Default
  }

  private calculateRouteDistance(orders: Order[]): number {
    // Simplified distance calculation
    const baseDistance = 15; // Base distance to first location
    const additionalDistance = orders.length * 8; // 8km average between stops
    return baseDistance + additionalDistance;
  }

  private calculateEstimatedTime(orders: Order[]): number {
    // Estimated time in minutes
    const baseTime = 30; // Base travel time
    const stopTime = orders.length * 15; // 15 minutes per stop
    const travelTime = this.calculateRouteDistance(orders) * 2; // 2 minutes per km
    return baseTime + stopTime + travelTime;
  }

  private planBackhaul(zone: string, orders: Order[]): BackhaulPickup[] {
    // Simulate backhaul planning to reduce empty returns
    const backhauls: BackhaulPickup[] = [];
    
    // Add some mock backhaul pickups
    if (Math.random() > 0.5) {
      backhauls.push({
        storeId: `store_${zone.toLowerCase()}`,
        storeName: `${zone} Wholesale Hub`,
        items: ['Returns', 'Excess Inventory', 'New Stock'],
        estimatedValue: Math.floor(Math.random() * 5000) + 1000
      });
    }
    
    return backhauls;
  }

  simulateDelivery(routeId: string): void {
    const route = this.routes.find(r => r.id === routeId);
    if (!route) return;
    
    // Simulate real-time location updates
    const locations = [
      { lat: 28.6139, lng: 77.2090 }, // Delhi
      { lat: 19.0760, lng: 72.8777 }, // Mumbai
      { lat: 18.5204, lng: 73.8567 }, // Pune
      { lat: 12.9716, lng: 77.5946 }, // Bangalore
      { lat: 23.0225, lng: 72.5714 }  // Ahmedabad
    ];
    
    route.currentLocation = locations[Math.floor(Math.random() * locations.length)];
    
    // Simulate delivery progress
    setTimeout(() => {
      route.orders.forEach(orderId => {
        if (Math.random() > 0.3) { // 70% chance of delivery
          this.updateOrderStatus(orderId, 'delivered');
        }
      });
      
      if (route.orders.every(orderId => {
        const order = this.orders.find(o => o.id === orderId);
        return order?.status === 'delivered';
      })) {
        route.status = 'completed';
      }
      
      this.notifyListeners();
    }, 2000);
  }

  getRouteEfficiency(): { totalOrders: number; optimizedDistance: number; timeSaved: number; costSaved: number } {
    const totalOrders = this.routes.reduce((sum, route) => sum + route.orders.length, 0);
    const optimizedDistance = this.routes.reduce((sum, route) => sum + route.totalDistance, 0);
    const unoptimizedDistance = totalOrders * 25; // Assume 25km per order without optimization
    const distanceSaved = unoptimizedDistance - optimizedDistance;
    const timeSaved = distanceSaved * 2; // 2 minutes per km saved
    const costSaved = distanceSaved * 8; // ₹8 per km saved
    
    return {
      totalOrders,
      optimizedDistance,
      timeSaved,
      costSaved
    };
  }

  private startRouteOptimization() {
    // Re-optimize routes every 30 minutes
    setInterval(() => {
      this.optimizeRoutes();
    }, 30 * 60 * 1000);
  }
}

export const deliveryService = new DeliveryService();