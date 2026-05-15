import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, CanvasElement, CanvasLayout, ClassResponse, PageResponse } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-book',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './book.component.html',
  styleUrl: './book.component.scss'
})
export class BookComponent implements OnInit {
  classes = signal<ClassResponse[]>([]);
  pages = signal<PageResponse[]>([]);
  filteredPages = signal<PageResponse[]>([]);
  loading = signal(true);
  selectedPage = signal<PageResponse | null>(null);
  selectedClassId = signal<number | null>(null);
  searchQuery = '';

  totalPages = () => this.pages().length;
  totalStudents = () => new Set(this.pages().map(p => p.userId)).size;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.api.getClasses().subscribe(cls => this.classes.set(cls));
    this.loadPages();
  }

  loadPages() {
    this.loading.set(true);
    this.api.getPages(this.selectedClassId() ?? undefined).subscribe(pages => {
      this.pages.set(pages);
      this.filteredPages.set(pages);
      this.loading.set(false);
    });
  }

  filterClass(classId: number | null) {
    this.selectedClassId.set(classId);
    this.loadPages();
  }

  onSearch() {
    const q = this.searchQuery.toLowerCase();
    this.filteredPages.set(
      this.pages().filter(p =>
        p.userName.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q)
      )
    );
  }

  viewPage(page: PageResponse) { this.selectedPage.set(page); }
  closePage() { this.selectedPage.set(null); }

  isAdmin = () => this.auth.isAdmin();
  canEdit = (page: PageResponse) => page.userId === this.auth.currentUser()?.userId || this.auth.isAdmin();

  editPage(page: PageResponse) {
    this.closePage();
    this.router.navigate(['/rediger', page.id]);
  }

  deletePage(page: PageResponse) {
    if (!confirm(`Slet ${page.userName}s side?`)) return;
    this.api.deletePage(page.id).subscribe(() => {
      this.closePage();
      this.loadPages();
    });
  }

  getLayoutElements(page: PageResponse): CanvasElement[] {
    try {
      const layout: CanvasLayout = JSON.parse(page.layout || '{}');
      return layout.elements || [];
    } catch { return []; }
  }

  getFirstImage = (page: PageResponse) => page.mediaFiles.find(m => m.type === 'Image');
  getImageCount = (page: PageResponse) => page.mediaFiles.filter(m => m.type === 'Image').length;
  getVideoCount = (page: PageResponse) => page.mediaFiles.filter(m => m.type === 'Video').length;
  getPreview = (html: string) => html.replace(/<[^>]*>/g, '').substring(0, 100);
}
