import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

// Remplace le \ par des /
import { BalanceStoreService } from '../../../../core/services/balance-store.service';
@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './client-layout.html',
  styleUrls: ['./client-layout.css']
})
export class ClientLayout {
  // Déclare explicitement le type pour aider Angular
  public balanceStore = inject(BalanceStoreService);
}