import { Component, inject, OnInit } from '@angular/core';
import { BalanceStoreService } from '../../../core/services/balance-store.service';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [XofPipe],
  templateUrl: './dashboard.html'
})
export class Dashboard implements OnInit {
  balanceStore = inject(BalanceStoreService);

  ngOnInit() {
    // Appel pour initialiser le solde (téléphone de test)
    this.balanceStore.refresh('+221770000003');
  }
}