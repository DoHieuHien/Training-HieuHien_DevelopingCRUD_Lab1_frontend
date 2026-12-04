import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { ALL_ROLES, IMPORT_ROLES } from './core/models/role';
import { Login } from './features/auth/login/login';
import { Dashboard } from './features/dashboard/dashboard';
import { Forbidden } from './features/forbidden/forbidden';
import { ImportData } from './features/import-data/import-data';
import { LeaguesList } from './features/sport/leagues-list/leagues-list';
import { MatchesList } from './features/sport/matches-list/matches-list';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'forbidden', component: Forbidden },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      {
        path: 'import',
        component: ImportData,
        canActivate: [roleGuard],
        data: { roles: IMPORT_ROLES },
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'leagues',
        component: LeaguesList,
        canActivate: [roleGuard],
        data: { roles: ALL_ROLES },
      },
      {
        path: 'matches',
        component: MatchesList,
        canActivate: [roleGuard],
        data: { roles: ALL_ROLES },
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
