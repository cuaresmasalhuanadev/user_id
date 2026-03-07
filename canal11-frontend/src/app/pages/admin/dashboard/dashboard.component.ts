import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ContentService } from '../../../services/content.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="admin-page">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-brand">
          <span class="logo-icon">📺</span>
          <div>
            <div class="logo-text">CANAL <span class="logo-num">11</span> TV</div>
            <div class="logo-sub">Panel Admin · <span class="beta-badge">BETA</span></div>
          </div>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/admin" class="nav-item active">📋 Contenido</a>
          <a routerLink="/admin/add" class="nav-item">➕ Agregar</a>
          <a routerLink="/admin/users" class="nav-item">👥 Usuarios</a>
        </nav>
        <button class="btn-logout" (click)="logout()">🚪 Cerrar Sesión</button>
      </aside>

      <!-- Main -->
      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1>Gestión de Contenido</h1>
            <p>{{ contents.length }} item(s) registrados</p>
          </div>
          <a routerLink="/admin/add" class="btn btn-primary">➕ Agregar Contenido</a>
        </div>

        <div *ngIf="loading" class="loading-state">
          <div class="spinner"></div>
        </div>

        <div *ngIf="!loading && contents.length === 0" class="empty-state">
          <span>🎬</span>
          <p>No hay contenido aún. <a routerLink="/admin/add">Agregar primero</a></p>
        </div>

        <div *ngIf="alertMsg" class="toast" [class.toast-error]="alertType === 'error'" [class.toast-success]="alertType === 'success'">{{ alertMsg }}</div>

        <div *ngIf="!loading && contents.length > 0" class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Año</th>
                <th>Audio</th>
                <th>URL</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of contents">
                <td>
                  <div class="td-name">{{ item.name }}</div>
                  <div class="td-desc">{{ item.description | slice:0:60 }}{{ item.description.length > 60 ? '...' : '' }}</div>
                </td>
                <td><span class="type-badge">{{ item.tipo }}</span></td>
                <td>{{ item.year }}</td>
                <td>{{ item.audio }}</td>
                <td><span class="url-badge" [class.url-drive]="item.urlType === 'Drive'">{{ item.urlType }}</span></td>
                <td>
                  <button class="btn-delete" (click)="deleteContent(item._id)" [disabled]="deletingId === item._id">
                    {{ deletingId === item._id ? '...' : '🗑️ Eliminar' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  `,
    styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
    contents: any[] = [];
    loading = true;
    deletingId: string | null = null;
    alertMsg = '';
    alertType = 'success';

    constructor(
        private auth: AuthService,
        private contentSvc: ContentService,
        private router: Router
    ) { }

    ngOnInit() {
        this.loadContent();
    }

    loadContent() {
        this.loading = true;
        this.contentSvc.getAll().subscribe({
            next: (data) => { this.contents = data; this.loading = false; },
            error: () => { this.loading = false; },
        });
    }

    deleteContent(id: string) {
        if (!confirm('¿Eliminar este contenido?')) return;
        this.deletingId = id;
        this.contentSvc.delete(id).subscribe({
            next: () => {
                this.deletingId = null;
                this.contents = this.contents.filter(c => c._id !== id);
                this.showAlert('Contenido eliminado correctamente', 'success');
            },
            error: (err) => {
                this.deletingId = null;
                this.showAlert(err.error?.message || 'Error al eliminar', 'error');
            },
        });
    }

    showAlert(msg: string, type: string) {
        this.alertMsg = msg; this.alertType = type;
        setTimeout(() => { this.alertMsg = ''; }, 3000);
    }

    logout() { this.auth.logout(); }
}
