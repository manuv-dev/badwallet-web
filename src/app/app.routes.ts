import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'client/dashboard', pathMatch: 'full' },

  {
    path: 'client',
    loadComponent: () => import('./features/client/layouts/client-layout/client-layout').then(m => m.ClientLayout),
    children: [
      { 
        path: 'dashboard', 
        loadComponent: () => import('./features/client/dashboard/dashboard').then(m => m.Dashboard) 
      },
      { 
        path: 'transfer', 
        loadComponent: () => import('./features/client/transfer/transfer').then(m => m.Transfer) 
      },
      { 
        path: 'bills', 
        loadComponent: () => import('./features/client/bills/bills').then(m => m.Bills) 
      },
      { 
        path: 'transactions', 
        loadComponent: () => import('./features/client/transactions/transactions').then(m => m.Transactions) 
      }
    ]
  },

  {
    path: 'admin',
    redirectTo: 'admin/wallets',
    pathMatch: 'full'
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/agent/layouts/agent-layout/agent-layout').then(m => m.AgentLayout),
    children: [
      { 
        path: 'wallets', 
        loadComponent: () => import('./features/agent/wallet-list/wallet-list').then(m => m.WalletList) 
      },
      { 
        path: 'create-wallet', 
        loadComponent: () => import('./features/agent/wallet-create/wallet-create').then(m => m.WalletCreate) 
      }
    ]
  },

  { path: '**', redirectTo: 'client/dashboard' }
];