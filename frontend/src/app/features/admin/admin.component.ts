import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, ClassResponse, UserResponse } from '../../core/services/api.service';
import { NavbarComponent } from '../../shared/components/navbar.component';

type AdminTab = 'klasser' | 'brugere';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  template: `
    <app-navbar />
    <div class="admin-container">
      <h2>Admin Panel</h2>

      <div class="tabs">
        <button [class.active]="tab() === 'klasser'" (click)="tab.set('klasser')">Klasser</button>
        <button [class.active]="tab() === 'brugere'" (click)="tab.set('brugere')">Brugere</button>
      </div>

      @if (tab() === 'klasser') {
        <div class="section">
          <div class="section-header">
            <h3>Klasser ({{ classes().length }})</h3>
            <button (click)="showNewClass = true" class="btn-add">+ Ny klasse</button>
          </div>

          @if (showNewClass) {
            <div class="form-card">
              <h4>Opret klasse</h4>
              <div class="form-row">
                <div class="form-group">
                  <label>Klassenavn</label>
                  <input [(ngModel)]="newClass.name" placeholder="Fx 3A" />
                </div>
                <div class="form-group">
                  <label>Årgang</label>
                  <input type="number" [(ngModel)]="newClass.year" placeholder="2024" />
                </div>
              </div>
              <div class="form-actions">
                <button (click)="createClass()" class="btn-primary">Opret</button>
                <button (click)="showNewClass = false" class="btn-cancel">Annuller</button>
              </div>
            </div>
          }

          <div class="list">
            @for (cls of classes(); track cls.id) {
              <div class="list-item">
                <div class="list-item-info">
                  <strong>{{ cls.name }}</strong>
                  <span>Årgang {{ cls.year }} · {{ cls.studentCount }} elever</span>
                </div>
                <button (click)="deleteClass(cls)" class="btn-delete">Slet</button>
              </div>
            }
            @empty {
              <div class="empty">Ingen klasser oprettet endnu</div>
            }
          </div>
        </div>
      }

      @if (tab() === 'brugere') {
        <div class="section">
          <div class="section-header">
            <h3>Brugere ({{ users().length }})</h3>
            <button (click)="showNewUser = true" class="btn-add">+ Ny bruger</button>
          </div>

          @if (showNewUser) {
            <div class="form-card">
              <h4>Opret bruger</h4>
              <div class="form-row">
                <div class="form-group">
                  <label>Navn</label>
                  <input [(ngModel)]="newUser.name" placeholder="Fulde navn" />
                </div>
                <div class="form-group">
                  <label>Email</label>
                  <input type="email" [(ngModel)]="newUser.email" placeholder="elev@skole.dk" />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Adgangskode</label>
                  <input type="password" [(ngModel)]="newUser.password" placeholder="Mindst 6 tegn" />
                </div>
                <div class="form-group">
                  <label>Klasse</label>
                  <select [(ngModel)]="newUser.classId">
                    <option [ngValue]="null">Ingen klasse</option>
                    @for (cls of classes(); track cls.id) {
                      <option [ngValue]="cls.id">{{ cls.name }} ({{ cls.year }})</option>
                    }
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label>Rolle</label>
                <select [(ngModel)]="newUser.role">
                  <option value="Student">Elev</option>
                  <option value="Admin">Admin (lærer)</option>
                </select>
              </div>
              @if (formError()) {
                <div class="error-msg">{{ formError() }}</div>
              }
              <div class="form-actions">
                <button (click)="createUser()" class="btn-primary">Opret bruger</button>
                <button (click)="showNewUser = false; formError.set('')" class="btn-cancel">Annuller</button>
              </div>
            </div>
          }

          <div class="user-filter">
            <input [(ngModel)]="userSearch" placeholder="Søg bruger..." (input)="filterUsers()" />
            <select [(ngModel)]="userClassFilter" (change)="filterUsers()">
              <option value="">Alle klasser</option>
              @for (cls of classes(); track cls.id) {
                <option [value]="cls.id">{{ cls.name }}</option>
              }
            </select>
          </div>

          <div class="list">
            @for (user of filteredUsers(); track user.id) {
              <div class="list-item">
                <div class="list-item-info">
                  <strong>{{ user.name }}</strong>
                  <span>{{ user.email }}</span>
                  <div class="user-badges">
                    <span class="badge" [class.admin]="user.role === 'Admin'">{{ user.role === 'Admin' ? 'Admin' : 'Elev' }}</span>
                    @if (user.className) {
                      <span class="badge class">{{ user.className }}</span>
                    }
                  </div>
                </div>
                <button (click)="deleteUser(user)" class="btn-delete">Slet</button>
              </div>
            }
            @empty {
              <div class="empty">Ingen brugere fundet</div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-container { max-width: 900px; margin: 0 auto; padding: 24px; }
    h2 { color: #1a3a5c; margin-bottom: 20px; }
    .tabs { display: flex; gap: 4px; margin-bottom: 24px; border-bottom: 2px solid #e0e0e0; }
    .tabs button {
      padding: 10px 20px; background: none; border: none; cursor: pointer;
      font-size: 15px; color: #666; border-bottom: 2px solid transparent; margin-bottom: -2px;
    }
    .tabs button.active { color: #1a3a5c; border-bottom-color: #1a3a5c; font-weight: 600; }
    .section { background: white; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .section-header h3 { margin: 0; color: #1a3a5c; }
    .btn-add { padding: 8px 16px; background: #1a3a5c; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; }
    .form-card { background: #f8fafc; border-radius: 10px; padding: 20px; margin-bottom: 20px; border: 1px solid #e0e0e0; }
    .form-card h4 { margin: 0 0 16px; color: #333; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-group { margin-bottom: 14px; }
    label { display: block; font-size: 13px; font-weight: 600; color: #555; margin-bottom: 5px; }
    input, select {
      width: 100%; padding: 9px 12px; border: 1.5px solid #d0d0d0;
      border-radius: 7px; font-size: 14px; box-sizing: border-box;
    }
    input:focus, select:focus { outline: none; border-color: #2d6a9f; }
    .form-actions { display: flex; gap: 10px; }
    .btn-primary { padding: 9px 18px; background: #1a3a5c; color: white; border: none; border-radius: 7px; cursor: pointer; font-size: 13px; font-weight: 600; }
    .btn-cancel { padding: 9px 18px; background: #f0f0f0; color: #555; border: none; border-radius: 7px; cursor: pointer; font-size: 13px; }
    .error-msg { background: #fee; color: #c00; padding: 8px 12px; border-radius: 6px; font-size: 13px; margin-bottom: 12px; }
    .user-filter { display: flex; gap: 12px; margin-bottom: 16px; }
    .user-filter input { flex: 1; }
    .user-filter select { width: 180px; flex-shrink: 0; }
    .list { display: flex; flex-direction: column; gap: 8px; }
    .list-item {
      display: flex; align-items: center; gap: 16px;
      padding: 14px 16px; background: #f8fafc; border-radius: 8px; border: 1px solid #ebebeb;
    }
    .list-item-info { flex: 1; }
    .list-item-info strong { display: block; color: #1a3a5c; font-size: 15px; }
    .list-item-info span { font-size: 13px; color: #666; }
    .user-badges { display: flex; gap: 6px; margin-top: 4px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; background: #e8f0fe; color: #1a3a5c; }
    .badge.admin { background: #ffd700; color: #333; }
    .badge.class { background: #e8fce8; color: #2a7a2a; }
    .btn-delete { padding: 7px 14px; background: #fee; color: #c00; border: 1px solid #fcc; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; }
    .btn-delete:hover { background: #fcc; }
    .empty { text-align: center; padding: 24px; color: #aaa; font-size: 14px; }
  `]
})
export class AdminComponent implements OnInit {
  tab = signal<AdminTab>('klasser');
  classes = signal<ClassResponse[]>([]);
  users = signal<UserResponse[]>([]);
  filteredUsers = signal<UserResponse[]>([]);
  formError = signal('');
  showNewClass = false;
  showNewUser = false;
  userSearch = '';
  userClassFilter = '';

  newClass = { name: '', year: new Date().getFullYear() };
  newUser = { name: '', email: '', password: '', classId: null as number | null, role: 'Student' };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.api.getClasses().subscribe(c => this.classes.set(c));
    this.api.getUsers().subscribe(u => {
      this.users.set(u);
      this.filteredUsers.set(u);
    });
  }

  createClass() {
    if (!this.newClass.name.trim()) return;
    this.api.createClass(this.newClass.name, this.newClass.year).subscribe(() => {
      this.showNewClass = false;
      this.newClass = { name: '', year: new Date().getFullYear() };
      this.loadAll();
    });
  }

  deleteClass(cls: ClassResponse) {
    if (!confirm(`Slet klasse "${cls.name}"? Elever mister deres klassetilknytning.`)) return;
    this.api.deleteClass(cls.id).subscribe(() => this.loadAll());
  }

  createUser() {
    this.formError.set('');
    if (!this.newUser.name || !this.newUser.email || !this.newUser.password) {
      this.formError.set('Navn, email og adgangskode er påkrævet');
      return;
    }
    this.api.createUser(this.newUser).subscribe({
      next: () => {
        this.showNewUser = false;
        this.newUser = { name: '', email: '', password: '', classId: null, role: 'Student' };
        this.loadAll();
      },
      error: (e) => this.formError.set(e.error || 'Kunne ikke oprette bruger')
    });
  }

  deleteUser(user: UserResponse) {
    if (!confirm(`Slet bruger "${user.name}"? Alle deres sider slettes også.`)) return;
    this.api.deleteUser(user.id).subscribe(() => this.loadAll());
  }

  filterUsers() {
    let list = this.users();
    if (this.userSearch) {
      const q = this.userSearch.toLowerCase();
      list = list.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    if (this.userClassFilter) {
      list = list.filter(u => u.classId === +this.userClassFilter);
    }
    this.filteredUsers.set(list);
  }
}
