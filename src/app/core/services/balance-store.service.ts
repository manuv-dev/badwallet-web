import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, tap, throwError } from 'rxjs';

// Interface correspondant à la structure du JSON de votre API
interface Wallet {
  balance: number;
}

export interface BillItem {
  id: number;
  provider: string;
  amount: number;
  dueDate: string;
  status: string;
  reference?: string;
}

export interface TransactionItem {
  id: number;
  date: string;
  type: string;
  amount: number;
  description: string;
  balance: number;
}

@Injectable({ providedIn: 'root' })
export class BalanceStoreService {
  readonly balance = signal<number>(0);
  private readonly API_BASE_URL = 'http://localhost:8080/api';
  private readonly API_URL = `${this.API_BASE_URL}/wallets`;

  constructor(private http: HttpClient) {}

  refresh(phone: string): void {
    // On utilise Wallet au lieu de number
    this.http.get<Wallet>(`${this.API_URL}/${phone}/balance`).subscribe({
      next: (data) => this.balance.set(data.balance), // On extrait bien la propriété balance
      error: () => this.balance.set(0)
    });
  }
  readonly phoneNumber = signal<string>('+221770000003'); // Valeur par défaut normalisée

  // Méthode pour mettre à jour le numéro quand l'utilisateur se connecte
  setPhoneNumber(phone: string) {
    this.phoneNumber.set(phone);
  }

  transfer(sender: string, receiver: string, amount: number) {
    const url = `${this.API_URL}/transfer`;

    return this.http.post(url, {
      senderPhone: sender,
      receiverPhone: receiver,
      amount: amount
    }).pipe(
      tap(() => this.refresh(sender))
    );
  }

  getFactures(provider?: string) {
    let params = new HttpParams();
    if (provider?.trim()) {
      params = params.set('provider', provider.trim());
    }
    return this.http.get<BillItem[]>(`${this.API_BASE_URL}/external/factures`, { params });
  }

  payBill(phone: string, amount: number) {
    return this.http.post(`${this.API_URL}/pay`, {
      phoneNumber: phone,
      amount: Number(amount)
    }).pipe(
      tap(() => this.refresh(phone))
    );
  }

  payFactures(phone: string, factureIds: number[]) {
    return this.http.post(`${this.API_URL}/pay-factures`, {
      phoneNumber: phone,
      factureIds: factureIds
    }).pipe(
      tap(() => this.refresh(phone))
    );
  }

  getTransactions(phone: string, type?: string, fromDate?: string, toDate?: string) {
    let params = new HttpParams();
    if (type?.trim()) {
      params = params.set('type', type.trim());
    }
    if (fromDate) {
      params = params.set('fromDate', fromDate);
    }
    if (toDate) {
      params = params.set('toDate', toDate);
    }
    return this.http.get<TransactionItem[]>(`${this.API_URL}/${phone}/transactions`, { params });
  }

  getWallets(page = 0) {
    return this.http.get<any>(`${this.API_URL}?page=${page}&size=10`);
  }

  depositToWallet(phone: string, amount: number, paymentMethod: 'CREDIT_CARD' | 'WALLET_TARGET' | '' = 'CREDIT_CARD') {
    const payload = {
      amount: Number(amount),
      paymentMethod: paymentMethod || 'CREDIT_CARD'
    };

    return this.http.post(`${this.API_URL}/${phone}/deposit`, payload).pipe(
      tap(() => this.refresh(phone))
    );
  }

  withdrawFromWallet(phone: string, amount: number) {
    return this.http.post(`${this.API_URL}/withdraw`, {
      phoneNumber: phone,
      amount: Number(amount)
    }).pipe(
      tap(() => this.refresh(phone))
    );
  }

  createWallet(phone: string, balance: number, ownerName: string) {
    const normalizedPhone = phone?.trim();
    const normalizedOwner = ownerName?.trim();
    const payload = {
      phoneNumber: normalizedPhone,
      email: `${normalizedOwner?.toLowerCase().replace(/\s+/g, '.') || 'client'}@mail.com`,
      initialBalance: Number(balance),
      code: `WLT-${(normalizedOwner || 'TEST').toUpperCase().replace(/\s+/g, '-')}`,
      currency: 'XOF'
    };

    return this.http.post(`${this.API_URL}`, payload).pipe(
      catchError((error) => {
        if (error.status === 404 || error.status >= 500) {
          return this.http.post(`${this.API_BASE_URL}/wallet/create`, payload);
        }
        return throwError(() => error);
      })
    );
  }
}