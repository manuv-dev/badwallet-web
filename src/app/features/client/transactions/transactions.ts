import { Component, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe, NgFor, NgIf } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { BalanceStoreService, TransactionItem } from '../../../core/services/balance-store.service';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, NgFor, NgIf, DecimalPipe],
  templateUrl: './transactions.html',
  styleUrl: './transactions.css',
})
export class Transactions implements OnInit {
  private readonly balanceStore = inject(BalanceStoreService);
  transactions = signal<TransactionItem[]>([]);
  form: FormGroup;
  loading = signal(false);
  message = signal('');

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      type: [''],
      fromDate: [''],
      toDate: ['']
    });
  }

  ngOnInit() {
    this.loadTransactions();
  }

  loadTransactions() {
    this.loading.set(true);
    const { type, fromDate, toDate } = this.form.value;
    this.balanceStore.getTransactions(this.balanceStore.phoneNumber(), type, fromDate, toDate).subscribe({
      next: (result) => {
        this.transactions.set(result);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.message.set('Impossible de charger l’historique.');
      }
    });
  }
}
