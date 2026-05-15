import { Component, OnInit, signal, ViewChild, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ApiService, CanvasElement, CanvasLayout } from '../../../core/services/api.service';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

interface DragState {
  elId: string;
  startMouseX: number;
  startMouseY: number;
  startElX: number;
  startElY: number;
}

interface ResizeState {
  elId: string;
  startMouseX: number;
  startMouseY: number;
  startW: number;
  startH: number;
}

@Component({
  selector: 'app-page-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './page-editor.component.html',
  styleUrl: './page-editor.component.scss'
})
export class PageEditorComponent implements OnInit {
  title = '';
  pageId: number | null = null;
  isNew = true;
  saving = signal(false);
  error = signal('');
  elements = signal<CanvasElement[]>([]);
  selectedId = signal<string | null>(null);
  editingId = signal<string | null>(null);

  showMediaModal = signal(false);
  modalFile: File | null = null;
  modalPreviewUrl = signal('');
  modalIsVideo = signal(false);
  modalCaption = '';
  modalVideoError = signal('');
  modalUploading = signal(false);

  private dragState: DragState | null = null;
  private resizeState: ResizeState | null = null;

  @ViewChild('canvas') canvasRef!: ElementRef<HTMLDivElement>;

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.pageId = +id;
      this.isNew = false;
      this.api.getPage(this.pageId).subscribe(page => {
        this.title = page.title;
        try {
          const layout: CanvasLayout = JSON.parse(page.layout || '{}');
          this.elements.set(layout.elements || []);
        } catch {
          this.elements.set([]);
        }
      });
    }
  }

  @HostListener('document:mouseup')
  onDocumentMouseUp() {
    this.dragState = null;
    this.resizeState = null;
  }

  safe(html: string | undefined): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html || '');
  }

  isTextEl(id: string): boolean {
    return this.elements().some(e => e.id === id && e.type === 'text');
  }

  applyFormat(command: string) {
    document.execCommand(command, false);
    this.focusEditDiv();
  }

  applyFontSize(size: string) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) {
      this.focusEditDiv();
      return;
    }
    const span = document.createElement('span');
    span.style.fontSize = size;
    try {
      range.surroundContents(span);
    } catch {
      span.appendChild(range.extractContents());
      range.insertNode(span);
    }
    const newRange = document.createRange();
    newRange.selectNodeContents(span);
    sel.removeAllRanges();
    sel.addRange(newRange);
  }

  applyAlign(align: string) {
    document.execCommand('justify' + align.charAt(0).toUpperCase() + align.slice(1), false);
    this.focusEditDiv();
  }

  private focusEditDiv() {
    const div = document.querySelector('[data-edit-content]') as HTMLElement;
    if (div) div.focus();
  }

  startDrag(e: MouseEvent, el: CanvasElement) {
    if (this.editingId() === el.id) return;
    if ((e.target as HTMLElement).classList.contains('resize-handle')) return;
    if ((e.target as HTMLElement).tagName === 'VIDEO') return;
    e.preventDefault();
    this.selectedId.set(el.id);
    this.dragState = {
      elId: el.id,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startElX: el.x,
      startElY: el.y
    };
  }

  startResize(e: MouseEvent, el: CanvasElement) {
    e.preventDefault();
    e.stopPropagation();
    this.resizeState = {
      elId: el.id,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startW: el.width,
      startH: el.height
    };
  }

  onCanvasMouseMove(e: MouseEvent) {
    if (!this.dragState && !this.resizeState) return;
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();

    if (this.dragState) {
      const dx = (e.clientX - this.dragState.startMouseX) / rect.width * 100;
      const dy = (e.clientY - this.dragState.startMouseY) / rect.height * 100;
      const s = this.dragState;
      this.elements.update(els => els.map(el => {
        if (el.id !== s.elId) return el;
        return {
          ...el,
          x: Math.max(0, Math.min(100 - el.width, s.startElX + dx)),
          y: Math.max(0, Math.min(100 - el.height, s.startElY + dy))
        };
      }));
    }

    if (this.resizeState) {
      const dw = (e.clientX - this.resizeState.startMouseX) / rect.width * 100;
      const dh = (e.clientY - this.resizeState.startMouseY) / rect.height * 100;
      const s = this.resizeState;
      this.elements.update(els => els.map(el => {
        if (el.id !== s.elId) return el;
        return {
          ...el,
          width: Math.max(8, s.startW + dw),
          height: Math.max(5, s.startH + dh)
        };
      }));
    }
  }

  onCanvasClick(e: MouseEvent) {
    if (e.target === this.canvasRef.nativeElement) {
      this.selectedId.set(null);
      this.editingId.set(null);
    }
  }

  addText() {
    const id = crypto.randomUUID();
    const offset = (this.elements().length % 6) * 3;
    this.elements.update(els => [...els, {
      id, type: 'text',
      x: 10 + offset, y: 10 + offset,
      width: 38, height: 18, content: ''
    }]);
    this.selectedId.set(id);
    this.editingId.set(id);
    this.initEditDiv('');
  }

  startTextEdit(e: MouseEvent, el: CanvasElement) {
    e.stopPropagation();
    this.editingId.set(el.id);
    this.initEditDiv(el.content || '');
  }

  private initEditDiv(html: string) {
    setTimeout(() => {
      const div = document.querySelector('[data-edit-content]') as HTMLDivElement;
      if (!div) return;
      div.innerHTML = html;
      div.focus();
      const range = document.createRange();
      range.selectNodeContents(div);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }, 50);
  }

  saveTextEdit(el: CanvasElement, e: Event) {
    const html = (e.target as HTMLDivElement).innerHTML;
    const cleaned = html === '<br>' ? '' : html;
    this.elements.update(els => els.map(x => x.id === el.id ? { ...x, content: cleaned } : x));
    this.editingId.set(null);
  }

  deleteElement(el: CanvasElement) {
    this.elements.update(els => els.filter(x => x.id !== el.id));
    this.selectedId.set(null);
  }

  openMediaModal() {
    if (!this.pageId) {
      this.error.set('Gem siden først for at tilføje billeder og videoer.');
      return;
    }
    this.modalFile = null;
    this.modalPreviewUrl.set('');
    this.modalIsVideo.set(false);
    this.modalCaption = '';
    this.modalVideoError.set('');
    this.showMediaModal.set(true);
  }

  async onModalFileSelected(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) {
      this.modalVideoError.set('Kun billeder og videoer er tilladt.');
      return;
    }
    if (isVideo) {
      const err = await this.validateVideoDuration(file);
      if (err) { this.modalVideoError.set(err); return; }
    }
    this.modalVideoError.set('');
    this.modalFile = file;
    this.modalIsVideo.set(isVideo);
    const reader = new FileReader();
    reader.onload = ev => this.modalPreviewUrl.set(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  private validateVideoDuration(file: File): Promise<string | null> {
    return new Promise(resolve => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      const url = URL.createObjectURL(file);
      video.src = url;
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        if (video.duration > 10) {
          resolve(`Videoen er ${Math.round(video.duration)} sek. lang – maks er 10 sekunder.`);
        } else resolve(null);
      };
      video.onerror = () => { URL.revokeObjectURL(url); resolve('Kunne ikke læse videofilen.'); };
    });
  }

  confirmMediaUpload() {
    if (!this.modalFile || !this.pageId) return;
    this.modalUploading.set(true);
    this.api.uploadMedia(this.pageId, this.modalFile).subscribe({
      next: media => {
        const id = crypto.randomUUID();
        const isVideo = this.modalIsVideo();
        const offset = (this.elements().length % 5) * 4;
        this.elements.update(els => [...els, {
          id,
          type: isVideo ? 'video' : 'image',
          x: 10 + offset, y: 10 + offset,
          width: isVideo ? 50 : 42,
          height: isVideo ? 36 : 42,
          mediaId: media.id, mediaUrl: media.url,
          caption: this.modalCaption.trim() || undefined
        }]);
        this.selectedId.set(id);
        this.modalUploading.set(false);
        this.showMediaModal.set(false);
      },
      error: () => {
        this.modalVideoError.set('Upload fejlede. Tjek filtype og størrelse.');
        this.modalUploading.set(false);
      }
    });
  }

  save() {
    if (!this.title.trim()) {
      this.error.set('Titel er påkrævet');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const layout = JSON.stringify({ elements: this.elements() });
    const op = this.isNew
      ? this.api.createPage(this.title, '', layout)
      : this.api.updatePage(this.pageId!, this.title, '', layout);
    op.subscribe({
      next: page => {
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
}
