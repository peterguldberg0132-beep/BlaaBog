import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="nav-brand">
        <span>📘</span>
        <span>Blå Bog</span>
      </div>
      <div class="nav-links">
        <a routerLink="/bog" routerLinkActive="active">Årbogen</a>
        <a routerLink="/mine-sider" routerLinkActive="active">Mine sider</a>
        @if (isAdmin()) {
          <a routerLink="/admin" routerLinkActive="active" class="admin-link">Admin</a>
        }
      </div>
      <div class="nav-user">
        <span class="username">{{ userName() }}</span>
        <button (click)="logout()" class="btn-logout">Log ud</button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: #1a3a5c;
      color: white;
      padding: 0 24px;
      height: 60px;
      display: flex;
      align-items: center;
      gap: 24px;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    .nav-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 700;
      margin-right: 16px;
    }
    .nav-links {
      display: flex;
      gap: 4px;
      flex: 1;
    }
    .nav-links a {
      color: rgba(255,255,255,0.8);
      text-decoration: none;
      padding: 6px 14px;
      border-radius: 6px;
      font-size: 14px;
      transition: all 0.2s;
    }
    .nav-links a:hover, .nav-links a.active {
      color: white;
      background: rgba(255,255,255,0.15);
    }
    .admin-link { color: #ffd700 !important; }
    .nav-user {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .username { font-size: 14px; opacity: 0.9; }
    .btn-logout {
      background: rgba(255,255,255,0.15);
      color: white;
      border: 1px solid rgba(255,255,255,0.3);
      padding: 6px 14px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      transition: all 0.2s;
    }
    .btn-logout:hover { background: rgba(255,255,255,0.25); }
  `]
})
export class NavbarComponent {
  isAdmin = computed(() => this.auth.isAdmin());
  userName = computed(() => this.auth.currentUser()?.name ?? '');

  constructor(private auth: AuthService) {}

  logout() { this.auth.logout(); }
}
