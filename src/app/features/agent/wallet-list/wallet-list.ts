import { Component, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BalanceStoreService } from '../../../core/services/balance-store.service';

@Component({
  selector: 'app-wallet-list',
  standalone: true,
  imports: [NgFor, NgIf, DecimalPipe, FormsModule],
  templateUrl: './wallet-list.html',
  styleUrl: './wallet-list.css',
})
export class WalletList implements OnInit {
  private readonly balanceStore = inject(BalanceStoreService);
  wallets = signal<any[]>([]);
  filteredWallets = signal<any[]>([]);
  loading = signal(false);
  message = signal('');
  searchTerm = signal('');
  selectedWallet = signal<any | null>(null);
  actionType = signal<'deposit' | 'withdraw' | null>(null);
  actionAmount = signal<number | null>(null);
  selectedActionType = signal<'deposit' | 'withdraw' | ''>('');
  paymentMethod = signal<'CREDIT_CARD' | 'WALLET_TARGET' | ''>('');
  currentPage = signal(0);
  totalPages = signal(0);
  hasNextPage = signal(false);
  hasPreviousPage = signal(false);

  ngOnInit() {
    this.loadWallets();
  }

  loadWallets(page = 0) {
    this.loading.set(true);
    this.balanceStore.getWallets(page).subscribe({
      next: (response: any) => {
        const data = response.content ?? [];
        this.wallets.set(data);
        this.filteredWallets.set(data);
        this.currentPage.set(response.number ?? page);
        this.totalPages.set(response.totalPages ?? 0);
        this.hasNextPage.set((response.number ?? page) < (response.totalPages ?? 1) - 1);
        this.hasPreviousPage.set((response.number ?? page) > 0);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.message.set('Impossible de charger les wallets.');
      }
    });
  }

  search() {
    const term = this.searchTerm().toLowerCase();
    this.filteredWallets.set(
      this.wallets().filter((wallet) =>
        `${wallet.ownerName ?? ''} ${wallet.phoneNumber ?? ''}`.toLowerCase().includes(term)
      )
    );
  }

  goToPage(page: number) {
    if (page < 0) return;
    this.loadWallets(page);
  }

  selectWallet(wallet: any) {
    this.selectedWallet.set(wallet);
    this.actionType.set(null);
    this.actionAmount.set(null);
    this.selectedActionType.set('');
    this.paymentMethod.set('');
  }

  openAction(type: 'deposit' | 'withdraw') {
    if (!this.selectedWallet()) {
      this.message.set('Sélectionnez d’abord un wallet.');
      return;
    }
    this.selectedActionType.set(type);
    this.actionType.set(type);
    if (type !== 'deposit') {
      this.paymentMethod.set('');
    }
  }

  submitAction() {
    const wallet = this.selectedWallet();
    const amount = this.actionAmount();
    const type = this.selectedActionType() || this.actionType();
    if (!wallet || !amount || amount <= 0) {
      this.message.set('Saisissez un montant valide.');
      return;
    }

    if (type === 'deposit' && !this.paymentMethod()) {
      this.message.set('Choisissez une méthode de paiement pour le dépôt.');
      return;
    }

    if (!type) {
      this.message.set('Choisissez une action avant de valider.');
      return;
    }

    this.actionType.set(type);
    this.loading.set(true);
    const operation = type === 'deposit'
      ? this.balanceStore.depositToWallet(wallet.phoneNumber, amount, this.paymentMethod())
      : this.balanceStore.withdrawFromWallet(wallet.phoneNumber, amount);

    operation.subscribe({
      next: () => {
        this.loading.set(false);
        const feeInfo = this.actionType() === 'withdraw' ? ` (frais de retrait calculés)` : '';
        this.message.set(`Opération ${this.actionType() === 'deposit' ? 'de dépôt' : 'de retrait'} effectuée${feeInfo}.`);
        this.actionType.set(null);
        this.selectedActionType.set('');
        this.paymentMethod.set('');
        this.actionAmount.set(null);
        this.loadWallets();
      },
      error: (err) => {
        this.loading.set(false);
        const backendMessage = err?.error?.message || err?.error?.error || err?.message;
        this.message.set(
          backendMessage
            ? `Échec de l’opération : ${backendMessage}`
            : 'Échec de l’opération. Vérifiez le montant et le wallet.'
        );
      }
    });
  }
}
