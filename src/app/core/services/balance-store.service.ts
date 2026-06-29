import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

// Interface correspondant à la structure du JSON de votre API
interface Wallet {
  balance: number;
}

@Injectable({ providedIn: 'root' })
export class BalanceStoreService {
  readonly balance = signal<number>(0);
  private readonly API_URL = 'http://localhost:8080/api/wallets';

  constructor(private http: HttpClient) {}

  refresh(phone: string): void {
    // On utilise Wallet au lieu de number
    this.http.get<Wallet>(`${this.API_URL}/${phone}/balance`).subscribe({
      next: (data) => this.balance.set(data.balance), // On extrait bien la propriété balance
      error: () => this.balance.set(0)
    });
  }
  readonly phoneNumber = signal<string>('+221 77 000 00 03'); // Valeur par défaut ou vide

  // Méthode pour mettre à jour le numéro quand l'utilisateur se connecte
  setPhoneNumber(phone: string) {
    this.phoneNumber.set(phone);
  }
// Dans balance-store.service.ts
  transfer(sender: string, receiver: string, amount: number) {
    // L'URL complète doit correspondre à la route de ton contrôleur Java
    const url = `${this.API_URL}/api/wallets/transfer`; 
    
    return this.http.post(url, { 
      senderPhone: sender, 
      receiverPhone: receiver, 
      amount: amount 
    }).pipe(
      tap(() => this.refresh(sender)) // Recharge le solde après succès
    );
  }
}