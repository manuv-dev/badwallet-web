import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BalanceStoreService } from '../../../core/services/balance-store.service'; // 2. Ton chemin correct
@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [ReactiveFormsModule],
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
      // 1. Récupération des données
      // 'phoneNumber' vient de ton input (destinataire)
      // 'amount' vient de ton input
      const { phoneNumber, amount } = this.transferForm.value;
      
      // Ton numéro connecté (le numéro actif)
      const sender = this.balanceStore.phoneNumber(); 

      this.balanceStore.transfer(sender, phoneNumber, amount).subscribe({
        next: () => {
          alert('Transfert réussi !');
          this.transferForm.reset({ 
              phoneNumber: '+221', // On remet le numéro par défaut après l'envoi
              amount: '' 
          });
        },
        error: (err) => {
          console.error('Erreur API:', err);
          alert('Échec du transfert : vérifiez le numéro destinataire.');
        }
      });
    }
  }
}
