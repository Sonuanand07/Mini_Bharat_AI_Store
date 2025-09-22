import { Store, PaymentRecord } from '../types';

class CreditService {
  private stores: Store[] = [];
  private listeners: ((stores: Store[]) => void)[] = [];

  constructor() {
    this.loadInitialData();
    this.startCreditMonitoring();
  }

  private loadInitialData() {
    this.stores = [
      {
        id: '1',
        name: 'Sharma Kirana Store',
        location: 'Delhi, Karol Bagh',
        owner: 'Rajesh Sharma',
        phone: '+91 98765 43210',
        creditScore: 785,
        totalOrders: 145,
        lastOrderDate: '2024-01-15',
        riskLevel: 'low',
        paymentHistory: this.generatePaymentHistory(145, 'good')
      },
      {
        id: '2',
        name: 'Gupta General Store',
        location: 'Mumbai, Andheri',
        owner: 'Suresh Gupta',
        phone: '+91 87654 32109',
        creditScore: 692,
        totalOrders: 89,
        lastOrderDate: '2024-01-14',
        riskLevel: 'medium',
        paymentHistory: this.generatePaymentHistory(89, 'average')
      },
      {
        id: '3',
        name: 'Patel Provision Store',
        location: 'Ahmedabad, Maninagar',
        owner: 'Kiran Patel',
        phone: '+91 76543 21098',
        creditScore: 821,
        totalOrders: 203,
        lastOrderDate: '2024-01-16',
        riskLevel: 'low',
        paymentHistory: this.generatePaymentHistory(203, 'excellent')
      },
      {
        id: '4',
        name: 'Khan Mart',
        location: 'Bangalore, Whitefield',
        owner: 'Mohammed Khan',
        phone: '+91 65432 10987',
        creditScore: 743,
        totalOrders: 167,
        lastOrderDate: '2024-01-13',
        riskLevel: 'low',
        paymentHistory: this.generatePaymentHistory(167, 'good')
      },
      {
        id: '5',
        name: 'Singh Super Store',
        location: 'Pune, Kothrud',
        owner: 'Harpreet Singh',
        phone: '+91 54321 09876',
        creditScore: 656,
        totalOrders: 98,
        lastOrderDate: '2024-01-12',
        riskLevel: 'medium',
        paymentHistory: this.generatePaymentHistory(98, 'poor')
      }
    ];
    this.notifyListeners();
  }

  private generatePaymentHistory(orderCount: number, quality: 'excellent' | 'good' | 'average' | 'poor'): PaymentRecord[] {
    const records: PaymentRecord[] = [];
    const recentCount = Math.min(10, orderCount);
    
    for (let i = 0; i < recentCount; i++) {
      const date = new Date(Date.now() - (i * 7 * 24 * 60 * 60 * 1000));
      const amount = Math.floor(Math.random() * 5000) + 1000;
      
      let status: 'paid' | 'pending' | 'overdue' = 'paid';
      let daysLate = 0;
      
      switch (quality) {
        case 'excellent':
          status = Math.random() > 0.05 ? 'paid' : 'pending';
          break;
        case 'good':
          status = Math.random() > 0.15 ? 'paid' : Math.random() > 0.5 ? 'pending' : 'overdue';
          if (status === 'overdue') daysLate = Math.floor(Math.random() * 5) + 1;
          break;
        case 'average':
          status = Math.random() > 0.25 ? 'paid' : Math.random() > 0.6 ? 'pending' : 'overdue';
          if (status === 'overdue') daysLate = Math.floor(Math.random() * 10) + 1;
          break;
        case 'poor':
          status = Math.random() > 0.4 ? 'paid' : Math.random() > 0.5 ? 'pending' : 'overdue';
          if (status === 'overdue') daysLate = Math.floor(Math.random() * 20) + 1;
          break;
      }
      
      records.push({
        id: `payment_${i}`,
        amount,
        date: date.toISOString(),
        status,
        daysLate: daysLate > 0 ? daysLate : undefined
      });
    }
    
    return records;
  }

  subscribe(listener: (stores: Store[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.stores]));
  }

  getStores(): Store[] {
    return [...this.stores];
  }

  getStore(id: string): Store | undefined {
    return this.stores.find(s => s.id === id);
  }

  calculateCreditScore(storeId: string): number {
    const store = this.getStore(storeId);
    if (!store) return 0;

    let score = 500; // Base score
    
    // Payment history (40% weight)
    const paymentScore = this.calculatePaymentScore(store.paymentHistory);
    score += paymentScore * 0.4;
    
    // Order volume (30% weight)
    const volumeScore = Math.min(200, store.totalOrders * 2);
    score += volumeScore * 0.3;
    
    // Recency (20% weight)
    const lastOrderDays = Math.floor((Date.now() - new Date(store.lastOrderDate).getTime()) / (1000 * 60 * 60 * 24));
    const recencyScore = Math.max(0, 100 - lastOrderDays * 2);
    score += recencyScore * 0.2;
    
    // Business longevity (10% weight)
    const longevityScore = Math.min(100, store.totalOrders / 2);
    score += longevityScore * 0.1;
    
    return Math.min(850, Math.max(300, Math.round(score)));
  }

  private calculatePaymentScore(paymentHistory: PaymentRecord[]): number {
    if (paymentHistory.length === 0) return 0;
    
    let score = 0;
    let totalWeight = 0;
    
    paymentHistory.forEach((payment, index) => {
      const weight = paymentHistory.length - index; // Recent payments have more weight
      totalWeight += weight;
      
      switch (payment.status) {
        case 'paid':
          score += payment.daysLate ? Math.max(50, 100 - payment.daysLate * 5) * weight : 100 * weight;
          break;
        case 'pending':
          score += 70 * weight;
          break;
        case 'overdue':
          score += Math.max(0, 30 - (payment.daysLate || 0) * 2) * weight;
          break;
      }
    });
    
    return totalWeight > 0 ? score / totalWeight : 0;
  }

  updateCreditScore(storeId: string): boolean {
    const store = this.stores.find(s => s.id === storeId);
    if (!store) return false;
    
    const newScore = this.calculateCreditScore(storeId);
    store.creditScore = newScore;
    
    // Update risk level
    if (newScore >= 750) {
      store.riskLevel = 'low';
    } else if (newScore >= 650) {
      store.riskLevel = 'medium';
    } else {
      store.riskLevel = 'high';
    }
    
    this.notifyListeners();
    return true;
  }

  addPaymentRecord(storeId: string, payment: Omit<PaymentRecord, 'id'>): boolean {
    const store = this.stores.find(s => s.id === storeId);
    if (!store) return false;
    
    const newPayment: PaymentRecord = {
      ...payment,
      id: `payment_${Date.now()}`
    };
    
    store.paymentHistory.unshift(newPayment);
    store.paymentHistory = store.paymentHistory.slice(0, 20); // Keep only recent 20 records
    
    this.updateCreditScore(storeId);
    return true;
  }

  getRiskyStores(): Store[] {
    return this.stores.filter(s => s.riskLevel === 'high');
  }

  private startCreditMonitoring() {
    // Update credit scores daily
    setInterval(() => {
      this.stores.forEach(store => {
        this.updateCreditScore(store.id);
      });
    }, 24 * 60 * 60 * 1000);
  }
}

export const creditService = new CreditService();