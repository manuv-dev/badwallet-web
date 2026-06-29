import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { DecimalPipe, NgFor, NgIf } from '@angular/common';
import { BalanceStoreService, BillItem } from '../../../core/services/balance-store.service';

@Component({
  selector: 'app-bills',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, NgFor, NgIf, DecimalPipe],
  templateUrl: './bills.html',
  styleUrl: './bills.css',
})
export class Bills implements OnInit {
  private readonly balanceStore = inject(BalanceStoreService);
  bills = signal<BillItem[]>([]);
  selectedFactures = signal<number[]>([]);
  providerFilter = signal('');
  form: FormGroup;
  loading = signal(false);
  message = signal('');

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      provider: ['']
    });
  }

  ngOnInit() {
    this.loadFactures();
  }

  loadFactures() {
    this.loading.set(true);
    const provider = this.form.get('provider')?.value;
    this.balanceStore.getFactures(provider).subscribe({
      next: (result) => {
        this.bills.set(result);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.message.set('Impossible de charger les factures.');
      }
    });
  }

  toggleFacture(id: number) {
    const ids = this.selectedFactures();
    if (ids.includes(id)) {
      this.selectedFactures.set(ids.filter((item) => item !== id));
    } else {
      this.selectedFactures.set([...ids, id]);
    }
  }

  paySingle(bill: BillItem) {
    this.loading.set(true);
    this.balanceStore.payBill(this.balanceStore.phoneNumber(), bill.amount).subscribe({
      next: () => {
        this.message.set(`Facture ${bill.reference ?? bill.id} payée avec succès.`);
        this.loadFactures();
      },
      error: () => {
        this.loading.set(false);
        this.message.set('Échec du paiement de la facture.');
      }
    });
  }

  paySelected() {
    const ids = this.selectedFactures();
    if (ids.length === 0) {
      this.message.set('Sélectionnez au moins une facture.');
      return;
    }

    this.loading.set(true);
    this.balanceStore.payFactures(this.balanceStore.phoneNumber(), ids).subscribe({
      next: () => {
        this.message.set('Factures payées avec succès.');
        this.selectedFactures.set([]);
        this.loadFactures();
      },
      error: () => {
        this.loading.set(false);
        this.message.set('Échec du paiement des factures.');
      }
    });
  }
}

