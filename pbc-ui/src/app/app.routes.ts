import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./website/website.component').then(m => m.WebsiteComponent) },
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },
  {
    path: '',
    loadComponent: () => import('./layout/shell.component').then(m => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'players', loadComponent: () => import('./features/players/player-list.component').then(m => m.PlayerListComponent) },
      { path: 'players/new', loadComponent: () => import('./features/players/player-form.component').then(m => m.PlayerFormComponent) },
      { path: 'players/:id', loadComponent: () => import('./features/players/player-detail.component').then(m => m.PlayerDetailComponent) },
      { path: 'players/:id/edit', loadComponent: () => import('./features/players/player-form.component').then(m => m.PlayerFormComponent) },
      { path: 'attendance', loadComponent: () => import('./features/attendance/attendance.component').then(m => m.AttendanceComponent) },
      { path: 'fees', loadComponent: () => import('./features/fees/fees.component').then(m => m.FeesComponent) },
      { path: 'expenses', loadComponent: () => import('./features/expenses/expenses.component').then(m => m.ExpensesComponent) },
      { path: 'tournaments', loadComponent: () => import('./features/tournaments/tournaments.component').then(m => m.TournamentsComponent) },
      { path: 'matches', loadComponent: () => import('./features/matches/matches.component').then(m => m.MatchesComponent) },
      { path: 'jerseys', loadComponent: () => import('./features/jerseys/jerseys.component').then(m => m.JerseysComponent) },
      { path: 'equipment', loadComponent: () => import('./features/equipment/equipment.component').then(m => m.EquipmentComponent) },
      { path: 'sponsors', loadComponent: () => import('./features/sponsors/sponsors.component').then(m => m.SponsorsComponent) },
      { path: 'gallery', loadComponent: () => import('./features/gallery/gallery.component').then(m => m.GalleryComponent) },
      { path: 'users', canActivate: [adminGuard], loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent) },
      { path: 'documents', loadComponent: () => import('./features/documents/documents.component').then(m => m.DocumentsComponent) },
      { path: 'reports', loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent) },
    ]
  },
  { path: '**', redirectTo: '' }
];
