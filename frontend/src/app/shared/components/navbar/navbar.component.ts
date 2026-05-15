import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  isAdmin = computed(() => this.auth.isAdmin());
  userName = computed(() => this.auth.currentUser()?.name ?? '');

  constructor(private auth: AuthService) {}

  logout() { this.auth.logout(); }
}
