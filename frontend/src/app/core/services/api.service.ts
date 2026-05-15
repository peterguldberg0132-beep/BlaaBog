import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface ClassResponse {
  id: number;
  name: string;
  year: number;
  studentCount: number;
}

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  role: string;
  classId: number | null;
  className: string | null;
  createdAt: string;
}

export interface MediaFileResponse {
  id: number;
  fileName: string;
  originalName: string;
  type: string;
  url: string;
}

export interface CanvasElement {
  id: string;
  type: 'text' | 'image' | 'video';
  x: number;
  y: number;
  width: number;
  height: number;
  content?: string;
  mediaId?: number;
  mediaUrl?: string;
  caption?: string;
}

export interface CanvasLayout {
  elements: CanvasElement[];
}

export interface PageResponse {
  id: number;
  title: string;
  content: string;
  layout: string;
  userId: number;
  userName: string;
  className: string | null;
  createdAt: string;
  updatedAt: string;
  mediaFiles: MediaFileResponse[];
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Classes
  getClasses() {
    return this.http.get<ClassResponse[]>(`${this.base}/classes`);
  }
  createClass(name: string, year: number) {
    return this.http.post<ClassResponse>(`${this.base}/classes`, { name, year });
  }
  deleteClass(id: number) {
    return this.http.delete(`${this.base}/classes/${id}`);
  }

  // Users
  getUsers() {
    return this.http.get<UserResponse[]>(`${this.base}/users`);
  }
  createUser(data: { name: string; email: string; password: string; classId: number | null; role: string }) {
    return this.http.post<UserResponse>(`${this.base}/users`, data);
  }
  updateUser(id: number, data: { name: string; email: string; classId: number | null }) {
    return this.http.put(`${this.base}/users/${id}`, data);
  }
  deleteUser(id: number) {
    return this.http.delete(`${this.base}/users/${id}`);
  }
  changePassword(id: number, oldPassword: string, newPassword: string) {
    return this.http.post(`${this.base}/users/${id}/change-password`, { oldPassword, newPassword });
  }

  // Pages
  getPages(classId?: number) {
    let params = new HttpParams();
    if (classId) params = params.set('classId', classId);
    return this.http.get<PageResponse[]>(`${this.base}/pages`, { params });
  }
  getMyPages() {
    return this.http.get<PageResponse[]>(`${this.base}/pages/my`);
  }
  getPage(id: number) {
    return this.http.get<PageResponse>(`${this.base}/pages/${id}`);
  }
  createPage(title: string, content: string, layout: string = '{}') {
    return this.http.post<PageResponse>(`${this.base}/pages`, { title, content, layout });
  }
  updatePage(id: number, title: string, content: string, layout: string = '{}') {
    return this.http.put<PageResponse>(`${this.base}/pages/${id}`, { title, content, layout });
  }
  deletePage(id: number) {
    return this.http.delete(`${this.base}/pages/${id}`);
  }

  // Media
  uploadMedia(pageId: number, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<MediaFileResponse>(`${this.base}/pages/${pageId}/media`, formData);
  }
  deleteMedia(pageId: number, mediaId: number) {
    return this.http.delete(`${this.base}/pages/${pageId}/media/${mediaId}`);
  }
}
