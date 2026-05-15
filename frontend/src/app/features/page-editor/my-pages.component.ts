import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService, PageResponse } from '../../core/services/api.service';
import { NavbarComponent } from '../../shared/components/navbar.component';

@Component({
  selector: 'app-my-pages',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  template: `
    <app-navbar />
    <div class="my-pages-container">
      <div class="my-pages-header">
        <h2>Mine sider</h2>
        <button (click)="newPage()" class="btn-new">+ Ny side</button>
      </div>

      @if (loading()) {
        <div class="loading">Indlæser...</div>
      } @else {
        @if (pages().length === 0) {
          <div class="empty-state">
            <span>✏️</span>
            <h3>Du har ingen sider endnu</h3>
            <p>Opret din første side i årbogen</p>
            <button (click)="newPage()" class="btn-primary">Opret side</button>
          </div>
        } @else {
          <div class="pages-list">
            @for (page of pages(); track page.id) {
              <div class="page-item">
                <div class="page-item-thumb">
                  @if (getFirstImage(page); as img) {
                    <img [src]="img.url" [alt]="page.title" />
                  } @else {
                    <span>📄</span>
                  }
                </div>
                <div class="page-item-info">
                  <h3>{{ page.title }}</h3>
                  <p>{{ getPreview(page.content) }}</p>
                  <div class="page-meta">
                    <span>{{ page.mediaFiles.length }} medier</span>
                    <span>Opdateret: {{ page.updatedAt | date:'dd/MM/yyyy HH:mm' }}</span>
                  </div>
                </div>
                <div class="page-item-actions">
                  <button (click)="editPage(page)" class="btn-edit">Rediger</button>
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .my-pages-container { max-width: 860px; margin: 0 auto; padding: 24px; }
    .my-pages-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .my-pages-header h2 { margin: 0; color: #1a3a5c; font-size: 24px; }
    .btn-new { padding: 10px 20px; background: #1a3a5c; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; }
    .btn-new:hover { background: #2d6a9f; }
    .loading { text-align: center; padding: 48px; color: #666; }
    .empty-state { text-align: center; padding: 64px; }
    .empty-state span { font-size: 64px; display: block; margin-bottom: 16px; }
    .empty-state h3 { color: #333; margin-bottom: 8px; }
    .empty-state p { color: #666; margin-bottom: 24px; }
    .btn-primary { padding: 12px 28px; background: #1a3a5c; color: white; border: none; border-radius: 8px; font-size: 15px; cursor: pointer; }
    .pages-list { display: flex; flex-direction: column; gap: 12px; }
    .page-item {
      background: white; border-radius: 12px; padding: 20px; display: flex; gap: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08); align-items: center;
    }
    .page-item-thumb {
      width: 80px; height: 80px; border-radius: 8px; overflow: hidden;
      background: #f5f7fa; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
      font-size: 32px;
    }
    .page-item-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .page-item-info { flex: 1; min-width: 0; }
    .page-item-info h3 { margin: 0 0 4px; color: #1a3a5c; font-size: 16px; }
    .page-item-info p { color: #666; font-size: 13px; margin: 0 0 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .page-meta { display: flex; gap: 16px; font-size: 12px; color: #aaa; }
    .btn-edit { padding: 8px 16px; background: #2d6a9f; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; }
    .btn-edit:hover { background: #1a3a5c; }
  `]
})
export class MyPagesComponent implements OnInit {
  pages = signal<PageResponse[]>([]);
  loading = signal(true);

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.api.getMyPages().subscribe(pages => {
      this.pages.set(pages);
      this.loading.set(false);
    });
  }

  newPage() { this.router.navigate(['/ny-side']); }
  editPage(page: PageResponse) { this.router.navigate(['/rediger', page.id]); }
  getFirstImage = (page: PageResponse) => page.mediaFiles.find(m => m.type === 'Image');
  getPreview = (html: string) => html.replace(/<[^>]*>/g, '').substring(0, 120);
}
