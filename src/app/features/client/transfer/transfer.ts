import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { BalanceStoreService } from '../../../core/services/balance-store.service'; // 2. Ton chemin correct
@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  templateUrl: './transfer.html'
})
export class Transfer {
  transferForm: FormGroup;
  public balanceStore = inject(BalanceStoreService);
  constructor(private fb: FormBuilder) {
      this.transferForm = this.fb.group({
      phoneNumber: ['+221', [Validators.required, Validators.pattern('^\\+221[0-9]{9}$')]],
      amount: [null, [Validators.required, Validators.min(100)]]
    });
  }

    onTransfer() {
    if (this.transferForm.valid) {
      const { phoneNumber, amount } = this.transferForm.value;
      const sender = this.balanceStore.phoneNumber();
      const transferAmount = Number(amount);

      if (Number.isNaN(transferAmount)) {
        alert('Montant invalide.');
        return;
      }

      this.balanceStore.transfer(sender, phoneNumber, transferAmount).subscribe({
        next: () => {
          alert('Transfert réussi !');
          this.transferForm.reset({
            phoneNumber: '+221',
            amount: null
          });
        },
        error: (err) => {
          console.error('Erreur API:', err);
          alert('Échec du transfert : vérifiez les numéros et réessayez.');
        }
      });
    }
  }
}
