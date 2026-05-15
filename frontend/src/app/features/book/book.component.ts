import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, ClassResponse, PageResponse } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NavbarComponent } from '../../shared/components/navbar.component';

@Component({
  selector: 'app-book',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  template: `
    <app-navbar />
    <div class="book-container">
      <div class="book-header">
        <h2>Skolens Blå Bog</h2>
        <p>{{ totalPages() }} sider fra {{ totalStudents() }} elever</p>
      </div>

      <div class="class-tabs">
        <button
          [class.active]="selectedClassId() === null"
          (click)="filterClass(null)"
          class="tab-btn">
          Alle klasser
        </button>
        @for (cls of classes(); track cls.id) {
          <button
            [class.active]="selectedClassId() === cls.id"
            (click)="filterClass(cls.id)"
            class="tab-btn">
            {{ cls.name }} ({{ cls.studentCount }})
          </button>
        }
      </div>

      <div class="search-bar">
        <input
          type="search"
          [(ngModel)]="searchQuery"
          placeholder="Søg efter elev eller indhold..."
          (input)="onSearch()" />
      </div>

      @if (loading()) {
        <div class="loading">Indlæser årbogen...</div>
      } @else {
        <div class="pages-grid">
          @for (page of filteredPages(); track page.id) {
            <div class="page-card" (click)="viewPage(page)">
              <div class="page-thumb">
                @if (getFirstImage(page); as img) {
                  <img [src]="img.url" [alt]="img.originalName" />
                } @else {
                  <div class="page-placeholder">
                    <span>📄</span>
                  </div>
                }
              </div>
              <div class="page-info">
                <h3>{{ page.userName }}</h3>
                @if (page.className) {
                  <span class="class-badge">{{ page.className }}</span>
                }
                <p class="page-title">{{ page.title }}</p>
                <p class="page-preview" [innerHTML]="getPreview(page.content)"></p>
                <div class="page-meta">
                  @if (page.mediaFiles.length > 0) {
                    <span class="media-count">
                      {{ getImageCount(page) }} 📷  {{ getVideoCount(page) }} 🎥
                    </span>
                  }
                  <span class="date">{{ page.updatedAt | date:'dd/MM/yyyy' }}</span>
                </div>
              </div>
            </div>
          }
          @empty {
            <div class="empty-state">
              <span>📚</span>
              <p>Ingen sider endnu</p>
            </div>
          }
        </div>
      }
    </div>

    @if (selectedPage()) {
      <div class="modal-overlay" (click)="closePage()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <h2>{{ selectedPage()!.userName }}</h2>
              @if (selectedPage()!.className) {
                <span class="class-badge">{{ selectedPage()!.className }}</span>
              }
            </div>
            <div class="modal-actions">
              @if (canEdit(selectedPage()!)) {
                <button (click)="editPage(selectedPage()!)" class="btn-edit">Rediger</button>
              }
              @if (isAdmin()) {
                <button (click)="deletePage(selectedPage()!)" class="btn-delete">Slet</button>
              }
              <button (click)="closePage()" class="btn-close">✕</button>
            </div>
          </div>
          <h3 class="modal-title">{{ selectedPage()!.title }}</h3>
          <div class="modal-body" [innerHTML]="selectedPage()!.content"></div>
          @if (selectedPage()!.mediaFiles.length > 0) {
            <div class="media-gallery">
              @for (media of selectedPage()!.mediaFiles; track media.id) {
                @if (media.type === 'Image') {
                  <img [src]="media.url" [alt]="media.originalName" class="gallery-image" />
                } @else {
                  <video [src]="media.url" controls class="gallery-video"></video>
                }
              }
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .book-container { max-width: 1200px; margin: 0 auto; padding: 24px; }
    .book-header { text-align: center; margin-bottom: 32px; }
    .book-header h2 { font-size: 32px; color: #1a3a5c; margin-bottom: 4px; }
    .book-header p { color: #666; }
    .class-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .tab-btn {
      padding: 8px 16px; border: 2px solid #e0e0e0; background: white;
      border-radius: 20px; cursor: pointer; font-size: 14px; transition: all 0.2s;
    }
    .tab-btn:hover { border-color: #2d6a9f; color: #2d6a9f; }
    .tab-btn.active { background: #1a3a5c; color: white; border-color: #1a3a5c; }
    .search-bar { margin-bottom: 24px; }
    .search-bar input {
      width: 100%; padding: 12px 16px; border: 2px solid #e0e0e0;
      border-radius: 8px; font-size: 15px; box-sizing: border-box;
    }
    .search-bar input:focus { outline: none; border-color: #2d6a9f; }
    .loading { text-align: center; padding: 48px; color: #666; }
    .pages-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 20px;
    }
    .page-card {
      background: white; border-radius: 12px; overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08); cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      border: 1px solid #f0f0f0;
    }
    .page-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
    .page-thumb { height: 160px; overflow: hidden; background: #f5f7fa; }
    .page-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .page-placeholder { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 48px; }
    .page-info { padding: 16px; }
    .page-info h3 { margin: 0 0 6px; font-size: 16px; color: #1a3a5c; }
    .class-badge {
      display: inline-block; background: #e8f0fe; color: #1a3a5c;
      padding: 2px 8px; border-radius: 10px; font-size: 12px; margin-bottom: 8px;
    }
    .page-title { font-weight: 600; color: #333; margin: 4px 0; font-size: 14px; }
    .page-preview { color: #666; font-size: 13px; margin: 4px 0; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .page-meta { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
    .media-count { font-size: 12px; color: #888; }
    .date { font-size: 12px; color: #aaa; }
    .empty-state { grid-column: 1/-1; text-align: center; padding: 64px; color: #aaa; }
    .empty-state span { font-size: 64px; display: block; margin-bottom: 16px; }

    /* Modal */
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.6);
      z-index: 1000; display: flex; align-items: center; justify-content: center;
      padding: 16px;
    }
    .modal-content {
      background: white; border-radius: 16px; width: 100%; max-width: 760px;
      max-height: 90vh; overflow-y: auto; padding: 32px;
    }
    .modal-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
    .modal-header h2 { margin: 0 0 4px; color: #1a3a5c; font-size: 24px; }
    .modal-actions { display: flex; gap: 8px; }
    .modal-title { color: #333; margin: 12px 0 16px; font-size: 18px; }
    .modal-body { line-height: 1.6; color: #444; }
    .btn-edit { padding: 6px 14px; background: #2d6a9f; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; }
    .btn-delete { padding: 6px 14px; background: #e53e3e; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; }
    .btn-close { padding: 6px 12px; background: #f0f0f0; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; }
    .media-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; margin-top: 24px; }
    .gallery-image { width: 100%; height: 200px; object-fit: cover; border-radius: 8px; }
    .gallery-video { width: 100%; border-radius: 8px; }
  `]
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

  getFirstImage = (page: PageResponse) => page.mediaFiles.find(m => m.type === 'Image');
  getImageCount = (page: PageResponse) => page.mediaFiles.filter(m => m.type === 'Image').length;
  getVideoCount = (page: PageResponse) => page.mediaFiles.filter(m => m.type === 'Video').length;
  getPreview = (html: string) => html.replace(/<[^>]*>/g, '').substring(0, 100);
}
