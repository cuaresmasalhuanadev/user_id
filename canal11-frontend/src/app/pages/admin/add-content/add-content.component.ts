import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { ContentService } from '../../../services/content.service';

@Component({
    selector: 'app-add-content',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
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
          <a routerLink="/admin" class="nav-item">📋 Contenido</a>
          <a routerLink="/admin/add" class="nav-item active">➕ Agregar</a>
          <a routerLink="/admin/users" class="nav-item">👥 Usuarios</a>
        </nav>
        <button class="btn-logout" (click)="goBack()">🚪 Cerrar Sesión</button>
      </aside>

      <!-- Form -->
      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1>Agregar Contenido</h1>
            <p>Nuevo canal, película, serie, etc.</p>
          </div>
          <a routerLink="/admin" class="btn btn-outline">← Volver</a>
        </div>

        <div *ngIf="errorMsg" class="alert alert-error">{{ errorMsg }}</div>
        <div *ngIf="successMsg" class="alert alert-success">{{ successMsg }}</div>

        <div class="form-card">
          <form (ngSubmit)="onSubmit()" class="add-form">
            <div class="form-row">
              <div class="field">
                <label>Nombre</label>
                <input type="text" [(ngModel)]="form.name" name="name" placeholder="Ej: El Señor de los Anillos" required/>
              </div>
              <div class="field">
                <label>Tipo</label>
                <select [(ngModel)]="form.tipo" name="tipo" required>
                  <option value="">-- Seleccionar tipo --</option>
                  <option *ngFor="let t of tipos" [value]="t">{{ t }}</option>
                </select>
              </div>
            </div>

            <div class="field">
              <label>Descripción</label>
              <textarea [(ngModel)]="form.description" name="description" placeholder="Breve descripción del contenido..." rows="3" required></textarea>
            </div>

            <div class="form-row">
              <div class="field">
                <label>Año</label>
                <select [(ngModel)]="form.year" name="year" required>
                  <option value="">-- Seleccionar año --</option>
                  <option *ngFor="let y of years" [value]="y">{{ y }}</option>
                </select>
              </div>
              <div class="field">
                <label>Audio</label>
                <select [(ngModel)]="form.audio" name="audio" required>
                  <option value="">-- Seleccionar audio --</option>
                  <option value="Español">🇪🇸 Español</option>
                  <option value="Inglés">🇬🇧 Inglés</option>
                  <option value="Portugués">🇧🇷 Portugués</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="field">
                <label>Tipo de URL</label>
                <select [(ngModel)]="form.urlType" name="urlType" required>
                  <option value="">-- Seleccionar --</option>
                  <option value="Drive">📁 Google Drive</option>
                  <option value="Otro">🔗 Otro enlace</option>
                </select>
              </div>
              <div class="field">
                <label>URL del contenido</label>
                <input type="url" [(ngModel)]="form.url" name="url" placeholder="https://..." required/>
              </div>
            </div>

            <div *ngIf="form.urlType === 'Drive'" class="drive-notice">
              📁 <strong>Google Drive:</strong> Se abrirá en un modal con reproductor integrado. Asegúrate de que el archivo sea público.
            </div>
            <div *ngIf="form.urlType === 'Otro'" class="other-notice">
              🔗 <strong>Otro URL:</strong> Al reproducir, el usuario será redirigido a esa URL en una nueva pestaña.
            </div>

            <button type="submit" class="btn btn-primary btn-lg" [disabled]="loading">
              {{ loading ? 'Guardando...' : '✅ Guardar Contenido' }}
            </button>
          </form>
        </div>
      </main>
    </div>
  `,
    styleUrls: ['./add-content.component.css'],
})
export class AddContentComponent {
    form = { name: '', description: '', year: '', audio: '', tipo: '', urlType: '', url: '' };
    tipos = ['Canal', 'Película', 'Serie', 'Concierto', 'Drama', 'Documental', 'Novela', 'Animación'];
    years: number[] = [];
    loading = false;
    errorMsg = '';
    successMsg = '';

    constructor(private contentSvc: ContentService, private router: Router) {
        for (let y = 2026; y >= 2010; y--) this.years.push(y);
    }

    onSubmit() {
        if (!this.form.name || !this.form.description || !this.form.year || !this.form.audio || !this.form.tipo || !this.form.urlType || !this.form.url) {
            this.errorMsg = 'Por favor completa todos los campos';
            return;
        }
        this.loading = true;
        this.errorMsg = '';
        this.contentSvc.create({ ...this.form, year: Number(this.form.year) }).subscribe({
            next: () => {
                this.loading = false;
                this.successMsg = '¡Contenido agregado exitosamente!';
                this.form = { name: '', description: '', year: '', audio: '', tipo: '', urlType: '', url: '' };
                setTimeout(() => this.router.navigate(['/admin']), 1500);
            },
            error: (err) => {
                this.loading = false;
                this.errorMsg = err.error?.message || 'Error al guardar contenido';
            },
        });
    }

    goBack() { this.router.navigate(['/admin']); }
}
