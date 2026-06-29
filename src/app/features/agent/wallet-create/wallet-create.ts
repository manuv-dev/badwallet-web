import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { BalanceStoreService } from '../../../core/services/balance-store.service';

@Component({
  selector: 'app-wallet-create',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  templateUrl: './wallet-create.html',
  styleUrl: './wallet-create.css',
})
export class WalletCreate {
  private readonly balanceStore = inject(BalanceStoreService);
  private readonly router = inject(Router);
  form: FormGroup;
  loading = signal(false);
  message = signal('');

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      phone: ['+221', [Validators.required, Validators.pattern('^\\+221[0-9]{9}$')]],
      balance: [0, [Validators.required, Validators.min(0)]],
      ownerName: ['', Validators.required]
    });
  }

  createWallet() {
    if (this.form.invalid) {
      this.message.set('Veuillez remplir correctement tous les champs.');
      return;
    }

    this.loading.set(true);
    const { phone, balance, ownerName } = this.form.value;
    this.balanceStore.createWallet(phone, balance, ownerName).subscribe({
      next: () => {
        this.loading.set(false);
        this.message.set('Wallet créé avec succès.');
        this.form.reset({ phone: '+221', balance: 0, ownerName: '' });
        this.router.navigate(['/admin/wallets']);
      },
      error: (err) => {
        this.loading.set(false);
        const backendMessage = err?.error?.message || err?.error?.error || err?.message;
        this.message.set(
          backendMessage
            ? `Échec de la création du wallet : ${backendMessage}`
            : 'Échec de la création du wallet. Vérifiez le numéro et réessayez.'
        );
      }
    });
  }
}
