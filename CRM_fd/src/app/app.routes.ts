import { Routes } from '@angular/router';
import { authGuard } from './Core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'accounts', loadComponent: () => import('./features/accounts/accounts-list/accounts-list.component').then(m => m.AccountsListComponent) },
      { path: 'accounts/new', loadComponent: () => import('./features/accounts/account-form/account-form.component').then(m => m.AccountFormComponent) },
      { path: 'accounts/:id/edit', loadComponent: () => import('./features/accounts/account-form/account-form.component').then(m => m.AccountFormComponent) }
    ]
  },
  {
  path: 'accounts',
  loadComponent: () =>
    import('./features/accounts/accounts-list/accounts-list.component')
      .then(m => m.AccountsListComponent)
},
{
  path: 'accounts/new',
  loadComponent: () =>
    import('./features/accounts/account-form/account-form.component')
      .then(m => m.AccountFormComponent)
},
{
  path: 'accounts/:id/edit',
  loadComponent: () =>
    import('./features/accounts/account-form/account-form.component')
      .then(m => m.AccountFormComponent)
},
{
  path: 'opportunities',
  loadComponent: () =>
    import('./features/opportunities/pipeline.component')
      .then(m => m.PipelineComponent)
},
  { path: '**', redirectTo: 'login' }
];
