import { Routes } from '@angular/router';
import { authGuard, adminGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    },
    {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
    },
    {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent),
    },
    {
        path: 'watch',
        canActivate: [authGuard],
        loadComponent: () => import('./pages/watch/watch.component').then(m => m.WatchComponent),
    },
    {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/admin/dashboard/dashboard.component').then(m => m.DashboardComponent),
    },
    {
        path: 'admin/add',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/admin/add-content/add-content.component').then(m => m.AddContentComponent),
    },
    {
        path: 'admin/users',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/admin/users-list/users-list.component').then(m => m.UsersListComponent),
    },
    { path: '**', redirectTo: '' },
];
