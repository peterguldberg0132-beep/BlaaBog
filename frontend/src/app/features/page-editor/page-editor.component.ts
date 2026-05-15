import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { QuillModule } from 'ngx-quill';
import { ApiService, MediaFileResponse, PageResponse } from '../../core/services/api.service';
import { NavbarComponent } from '../../shared/components/navbar.component';

@Component({
  selector: 'app-page-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, QuillModule, NavbarComponent],
  template: `
    <app-navbar />
    <div class="editor-container">
      <div class="editor-header">
        <button (click)="goBack()" class="btn-back">← Tilbage</button>
        <h2>{{ isNew ? 'Ny side' : 'Rediger side' }}</h2>
      </div>

      <div class="editor-form">
        <div class="form-group">
          <label>Titel</label>
          <input type="text" [(ngModel)]="title" placeholder="Fx 'Min skolehistorie'" />
        </div>

        <div class="form-group">
          <label>Indhold</label>
          <quill-editor
            [(ngModel)]="content"
            [modules]="quillModules"
            placeholder="Skriv om dig selv, dine oplevelser, ambitioner..."
            style="min-height: 300px;">
          </quill-editor>
        </div>

        @if (error()) {
          <div class="error-msg">{{ error() }}</div>
        }

        <div class="form-actions">
          <button (click)="save()" [disabled]="saving()" class="btn-primary">
            {{ saving() ? 'Gemmer...' : (isNew ? 'Opret side' : 'Gem ændringer') }}
          </button>
        </div>
      </div>

      @if (!isNew && pageId) {
        <div class="media-section">
          <h3>Billeder og videoer</h3>
          <div class="media-grid">
            @for (media of mediaFiles(); track media.id) {
              <div class="media-item">
                @if (media.type === 'Image') {
                  <img [src]="media.url" [alt]="media.originalName" />
                } @else {
                  <video [src]="media.url" controls></video>
                }
                <div class="media-overlay">
                  <span class="media-name">{{ media.originalName }}</span>
                  <button (click)="deleteMedia(media)" class="btn-delete-media">✕</button>
                </div>
              </div>
            }
          </div>
          <div class="upload-area"
            [class.drag-over]="isDragging"
            (dragover)="onDragOver($event)"
            (dragleave)="isDragging = false"
            (drop)="onDrop($event)"
            (click)="fileInput.click()">
            <input #fileInput type="file" accept="image/*,video/*" multiple
              (change)="onFileSelected($event)" style="display:none" />
            <span class="upload-icon">📎</span>
            <p>Træk filer hertil eller klik for at vælge</p>
            <small>Billeder: JPEG, PNG, GIF, WebP · Videoer: MP4, WebM, OGG (max 500 MB)</small>
          </div>
          @if (uploading()) {
            <div class="upload-progress">Uploader...</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .editor-container { max-width: 860px; margin: 0 auto; padding: 24px; }
    .editor-header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
    .editor-header h2 { margin: 0; color: #1a3a5c; font-size: 24px; }
    .btn-back { background: none; border: none; color: #2d6a9f; cursor: pointer; font-size: 15px; padding: 0; }
    .editor-form { background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); margin-bottom: 24px; }
    .form-group { margin-bottom: 24px; }
    label { display: block; font-weight: 600; color: #333; margin-bottom: 8px; }
    input[type=text] {
      width: 100%; padding: 12px 16px; border: 2px solid #e0e0e0;
      border-radius: 8px; font-size: 15px; box-sizing: border-box;
    }
    input:focus { outline: none; border-color: #2d6a9f; }
    .form-actions { display: flex; justify-content: flex-end; margin-top: 24px; }
    .btn-primary { padding: 12px 28px; background: #1a3a5c; color: white; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; }
    .btn-primary:hover:not(:disabled) { background: #2d6a9f; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .error-msg { background: #fee; color: #c00; padding: 10px 14px; border-radius: 8px; margin-bottom: 16px; }

    .media-section { background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .media-section h3 { margin: 0 0 20px; color: #1a3a5c; }
    .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; margin-bottom: 20px; }
    .media-item { position: relative; border-radius: 8px; overflow: hidden; aspect-ratio: 1; background: #f5f7fa; }
    .media-item img, .media-item video { width: 100%; height: 100%; object-fit: cover; }
    .media-overlay {
      position: absolute; bottom: 0; left: 0; right: 0;
      background: linear-gradient(transparent, rgba(0,0,0,0.7));
      padding: 8px; display: flex; justify-content: space-between; align-items: flex-end;
    }
    .media-name { color: white; font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
    .btn-delete-media { background: rgba(255,255,255,0.2); border: none; color: white; width: 22px; height: 22px; border-radius: 50%; cursor: pointer; font-size: 12px; flex-shrink: 0; }
    .upload-area {
      border: 2px dashed #c0c0c0; border-radius: 12px; padding: 32px;
      text-align: center; cursor: pointer; transition: all 0.2s;
    }
    .upload-area:hover, .upload-area.drag-over { border-color: #2d6a9f; background: #f0f7ff; }
    .upload-icon { font-size: 32px; }
    .upload-area p { color: #555; margin: 8px 0 4px; }
    .upload-area small { color: #999; font-size: 12px; }
    .upload-progress { text-align: center; padding: 12px; color: #2d6a9f; font-weight: 600; }
  `]
})
export class PageEditorComponent implements OnInit {
  title = '';
  content = '';
  pageId: number | null = null;
  isNew = true;
  saving = signal(false);
  uploading = signal(false);
  error = signal('');
  mediaFiles = signal<MediaFileResponse[]>([]);
  isDragging = false;

  quillModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      [{ header: [1, 2, 3, false] }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['blockquote'],
      [{ color: [] }, { background: [] }],
      ['link'],
      ['clean']
    ]
  };

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.pageId = +id;
      this.isNew = false;
      this.api.getPage(this.pageId).subscribe(page => {
        this.title = page.title;
        this.content = page.content;
        this.mediaFiles.set(page.mediaFiles);
      });
    }
  }

  save() {
    if (!this.title.trim()) {
      this.error.set('Titel er påkrævet');
      return;
    }
    this.saving.set(true);
    this.error.set('');

    const op = this.isNew
      ? this.api.createPage(this.title, this.content)
      : this.api.updatePage(this.pageId!, this.title, this.content);

    op.subscribe({
      next: (page) => {
        if (this.isNew) {
          this.router.navigate(['/rediger', page.id]);
        } else {
          this.saving.set(false);
        }
      },
      error: () => {
        this.error.set('Kunne ikke gemme siden. Prøv igen.');
        this.saving.set(false);
      }
    });
  }

  goBack() { this.router.navigate(['/bog']); }

  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragging = true;
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging = false;
    if (e.dataTransfer?.files) this.uploadFiles(Array.from(e.dataTransfer.files));
  }

  onFileSelected(e: Event) {
    const files = (e.target as HTMLInputElement).files;
    if (files) this.uploadFiles(Array.from(files));
  }

  uploadFiles(files: File[]) {
    if (!this.pageId) return;
    this.uploading.set(true);
    let pending = files.length;
    files.forEach(file => {
      this.api.uploadMedia(this.pageId!, file).subscribe({
        next: (media) => {
          this.mediaFiles.update(list => [...list, media]);
          if (--pending === 0) this.uploading.set(false);
        },
        error: () => {
          this.error.set('Kunne ikke uploade filen. Tjek filtype og størrelse.');
          if (--pending === 0) this.uploading.set(false);
        }
      });
    });
  }

  deleteMedia(media: MediaFileResponse) {
    if (!confirm('Slet denne fil?')) return;
    this.api.deleteMedia(this.pageId!, media.id).subscribe(() => {
      this.mediaFiles.update(list => list.filter(m => m.id !== media.id));
    });
  }
}
