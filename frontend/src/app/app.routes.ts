import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/bog', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'bog',
    loadComponent: () => import('./features/book/book.component').then(m => m.BookComponent),
    canActivate: [authGuard]
  },
  {
    path: 'mine-sider',
    loadComponent: () => import('./features/page-editor/my-pages/my-pages.component').then(m => m.MyPagesComponent),
    canActivate: [authGuard]
  },
  {
    path: 'ny-side',
    loadComponent: () => import('./features/page-editor/page-editor/page-editor.component').then(m => m.PageEditorComponent),
    canActivate: [authGuard]
  },
  {
    path: 'rediger/:id',
    loadComponent: () => import('./features/page-editor/page-editor/page-editor.component').then(m => m.PageEditorComponent),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent),
    canActivate: [authGuard, adminGuard]
  },
  { path: '**', redirectTo: '/bog' }
];
