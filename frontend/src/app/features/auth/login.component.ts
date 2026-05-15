import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-logo">
          <span class="book-icon">📘</span>
          <h1>Blå Bog</h1>
          <p>Skolens digitale årbog</p>
        </div>
        <form (ngSubmit)="onLogin()" #loginForm="ngForm">
          <div class="form-group">
            <label>Email</label>
            <input type="email" [(ngModel)]="email" name="email" required placeholder="din@email.dk" />
          </div>
          <div class="form-group">
            <label>Adgangskode</label>
            <input type="password" [(ngModel)]="password" name="password" required placeholder="••••••••" />
          </div>
          @if (error) {
            <div class="error-msg">{{ error }}</div>
          }
          <button type="submit" [disabled]="loading" class="btn-primary">
            {{ loading ? 'Logger ind...' : 'Log ind' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #1a3a5c 0%, #2d6a9f 100%);
    }
    .login-card {
      background: white;
      border-radius: 16px;
      padding: 48px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    .login-logo {
      text-align: center;
      margin-bottom: 32px;
    }
    .book-icon { font-size: 48px; }
    h1 { font-size: 28px; color: #1a3a5c; margin: 8px 0 4px; }
    p { color: #666; margin: 0; }
    .form-group { margin-bottom: 20px; }
    label { display: block; font-weight: 600; color: #333; margin-bottom: 6px; font-size: 14px; }
    input {
      width: 100%; padding: 12px 16px; border: 2px solid #e0e0e0;
      border-radius: 8px; font-size: 15px; box-sizing: border-box;
      transition: border-color 0.2s;
    }
    input:focus { outline: none; border-color: #2d6a9f; }
    .error-msg { background: #fee; color: #c00; padding: 10px 14px; border-radius: 8px; margin-bottom: 16px; font-size: 14px; }
    .btn-primary {
      width: 100%; padding: 14px; background: #1a3a5c; color: white;
      border: none; border-radius: 8px; font-size: 16px; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
    }
    .btn-primary:hover:not(:disabled) { background: #2d6a9f; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  onLogin() {
    this.loading = true;
    this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/bog']),
      error: () => {
        this.error = 'Forkert email eller adgangskode';
        this.loading = false;
      }
    });
  }
}
