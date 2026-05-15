import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, ClassResponse, UserResponse } from '../../core/services/api.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

type AdminTab = 'klasser' | 'brugere';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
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
