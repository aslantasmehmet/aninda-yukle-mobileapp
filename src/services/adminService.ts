import { apiService } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AdminStats {
  totalUsers: number;
  totalDrivers: number;
  totalShippers: number;
  totalCargos: number;
  totalBids: number;
  totalRevenue: number;
  monthlyRevenue: number;
  activeUsers: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'driver' | 'admin';
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
  isPremium?: boolean;
}

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  amount: number;
  description: string;
  status: 'pending' | 'paid' | 'cancelled';
  createdAt: string;
  dueDate: string;
  user?: {
    _id: string;
    name: string;
    email: string;
  };
}

export interface PremiumPayment {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  plan: {
    name: string;
    price: number;
    duration: number;
  };
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  paymentMethod: string;
  createdAt: string;
}

class AdminService {
  private async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('auth_token');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  async getStats(): Promise<AdminStats> {
    const token = await this.getToken();
    return await apiService.get('/admin/stats', token || undefined);
  }

  async getUsers(): Promise<User[]> {
    const token = await this.getToken();
    return await apiService.get('/admin/users', token || undefined);
  }

  async deleteUser(userId: string): Promise<void> {
    const token = await this.getToken();
    return await apiService.delete(`/admin/users/${userId}`, token || undefined);
  }

  async toggleUserStatus(userId: string): Promise<User> {
    const token = await this.getToken();
    return await apiService.put(`/admin/users/${userId}/toggle-status`, undefined, token || undefined);
  }

  async getInvoices(): Promise<Invoice[]> {
    const token = await this.getToken();
    return await apiService.get('/admin/invoices', token || undefined);
  }

  async getPremiumPayments(): Promise<PremiumPayment[]> {
    const token = await this.getToken();
    return await apiService.get('/admin/premium-payments', token || undefined);
  }

  async uploadInvoice(invoiceData: {
    invoiceNumber: string;
    amount: number;
    description: string;
    dueDate: string;
    userId?: string;
  }): Promise<Invoice> {
    const token = await this.getToken();
    return await apiService.post('/admin/invoices', invoiceData, token || undefined);
  }

  async updateInvoiceStatus(invoiceId: string, status: 'pending' | 'paid' | 'cancelled'): Promise<Invoice> {
    const token = await this.getToken();
    return await apiService.put(`/admin/invoices/${invoiceId}/status`, { status }, token || undefined);
  }

  async deleteInvoice(invoiceId: string): Promise<void> {
    const token = await this.getToken();
    return await apiService.delete(`/admin/invoices/${invoiceId}`, token || undefined);
  }

  async makeAdmin(userId: string): Promise<{ message: string; user: User }> {
    const token = await this.getToken();
    return await apiService.put(`/admin/users/${userId}/make-admin`, undefined, token || undefined);
  }
}

export default new AdminService();