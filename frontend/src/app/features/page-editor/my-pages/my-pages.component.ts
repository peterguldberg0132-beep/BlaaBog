import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService, PageResponse } from '../../../core/services/api.service';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-my-pages',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './my-pages.component.html',
  styleUrl: './my-pages.component.scss'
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
