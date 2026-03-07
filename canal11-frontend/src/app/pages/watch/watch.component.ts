import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';
import { ContentService } from '../../services/content.service';

@Component({
  selector: 'app-watch',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="watch-page">
      <!-- Navbar -->
      <nav class="navbar">
        <div class="nav-brand">
          <span class="logo-icon">📺</span>
          <span class="logo-text">CANAL <span class="logo-num">11</span> TV</span>
          <span class="beta-badge">BETA</span>
        </div>
        <div class="nav-center">
          <div class="filters">
            <button *ngFor="let t of tipos" class="filter-btn" [class.active]="selectedTipo === t" (click)="filterByTipo(t)">{{ t }}</button>
          </div>
        </div>
        <div class="nav-right">
          <div class="credits-pill" [class.credits-unlimited]="(user?.credits ?? 0) >= 999999">
            <span class="credit-icon">{{ (user?.credits ?? 0) >= 999999 ? '♾' : '⚡' }}</span>
            <span><strong>{{ (user?.credits ?? 0) >= 999999 ? 'Ilimitado' : user?.credits ?? 0 }}</strong> créditos</span>
          </div>
          <div class="user-info">
            <span class="user-avatar">{{ user?.name?.charAt(0) | uppercase }}</span>
            <span class="user-name">{{ user?.name }}</span>
          </div>
          <button class="btn-logout" (click)="logout()">Salir</button>
        </div>
      </nav>

      <!-- Convenio Banner -->
      <div class="convenio-banner" *ngIf="showConvenio">
        <div class="convenio-content">
          <div class="convenio-left">
            <span class="convenio-icon">🤝</span>
            <div>
              <div class="convenio-title">¡Convenio Exclusivo!</div>
              <div class="convenio-desc">Tienes <strong>15% de descuento</strong> en nuestra tienda con el código:</div>
            </div>
          </div>
          <div class="convenio-right">
            <div class="convenio-code" (click)="copyCode()">
              <span>CANAL11TV</span>
              <span class="copy-icon">{{ codeCopied ? '✅' : '📋' }}</span>
            </div>
            <a href="https://www.biegsfritsstore.shop/tienda" target="_blank" class="convenio-btn">🛒 Ir a la Tienda</a>
          </div>
          <button class="convenio-close" (click)="showConvenio = false">✕</button>
        </div>
      </div>

      <!-- Main -->
      <main class="content-area">
        <div *ngIf="loading" class="loading">
          <div class="spinner"></div>
          <p>Cargando contenido...</p>
        </div>

        <div *ngIf="!loading && filteredContents.length === 0" class="empty-state">
          <span>🎬</span>
          <p>No hay contenido disponible aún.</p>
        </div>

        <div *ngIf="!loading" class="content-grid">
          <div *ngFor="let item of filteredContents" class="content-card" [class.card-drive]="item.urlType === 'Drive'">
            <div class="card-header-strip">
              <span class="card-tipo-badge">{{ item.tipo }}</span>
              <span class="card-url-badge" [class.badge-drive]="item.urlType === 'Drive'">
                {{ item.urlType === 'Drive' ? '▶ Drive' : '🔗 Web' }}
              </span>
            </div>
            <div class="card-body">
              <h3>{{ item.name }}</h3>
              <p class="card-desc">{{ item.description }}</p>
              <div class="card-meta">
                <span class="meta-tag">📅 {{ item.year }}</span>
                <span class="meta-tag">🔊 {{ item.audio }}</span>
                <span class="meta-tag credit-tag">⚡ 1 crédito</span>
              </div>
            </div>
            <button class="btn-play" (click)="playContent(item)" [disabled]="playingId === item._id">
              {{ playingId === item._id ? '⏳ Cargando...' : '▶ Reproducir' }}
            </button>
          </div>
        </div>
      </main>

      <!-- Drive Modal -->
      <div *ngIf="showModal" class="modal-overlay" (click)="closeModal()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div class="modal-title-group">
              <h3>{{ currentContent?.name }}</h3>
              <span class="modal-tipo">{{ currentContent?.tipo }} · {{ currentContent?.year }}</span>
            </div>
            <button class="modal-close" (click)="closeModal()">✕</button>
          </div>
          <div class="modal-body">
            <div *ngIf="!iframeLoaded" class="iframe-loading">
              <div class="spinner"></div>
              <p>Cargando reproductor...</p>
            </div>
            <iframe
              *ngIf="safeDriveUrl"
              [src]="safeDriveUrl"
              allow="autoplay; fullscreen; encrypted-media"
              allowfullscreen
              frameborder="0"
              (load)="onIframeLoad()"
              [class.iframe-ready]="iframeLoaded">
            </iframe>
          </div>
          <div class="modal-footer">
            <span class="credit-used">⚡ 1 crédito usado · Te quedan {{ (user?.credits ?? 0) >= 999999 ? '♾ Ilimitados' : user?.credits }} créditos</span>
          </div>
        </div>
      </div>

      <!-- Toast -->
      <div *ngIf="alertMsg" class="toast" [class.toast-error]="alertType === 'error'" [class.toast-success]="alertType === 'success'">
        {{ alertMsg }}
      </div>
    </div>
  `,
  styleUrls: ['./watch.component.css'],
})
export class WatchComponent implements OnInit {
  user: any;
  contents: any[] = [];
  filteredContents: any[] = [];
  tipos = ['Todos', 'Canal', 'Película', 'Serie', 'Concierto', 'Drama', 'Documental', 'Novela', 'Animación'];
  selectedTipo = 'Todos';
  loading = true;
  playingId: string | null = null;
  showModal = false;
  currentContent: any = null;
  safeDriveUrl: SafeResourceUrl | null = null;
  iframeLoaded = false;
  alertMsg = '';
  alertType = 'success';
  showConvenio = true;
  codeCopied = false;

  constructor(
    private auth: AuthService,
    private contentSvc: ContentService,
    private router: Router,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit() {
    this.user = this.auth.getUser();
    this.loadContent();
  }

  loadContent() {
    this.loading = true;
    this.contentSvc.getAll().subscribe({
      next: (data) => {
        this.contents = data;
        this.filteredContents = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showAlert('Error al cargar el contenido', 'error');
      },
    });
  }

  filterByTipo(tipo: string) {
    this.selectedTipo = tipo;
    this.filteredContents = tipo === 'Todos' ? this.contents : this.contents.filter(c => c.tipo === tipo);
  }

  playContent(item: any) {
    if ((this.user?.credits ?? 0) < 1 && this.user?.role !== 'admin') {
      this.showAlert('No tienes créditos suficientes. Contacta al administrador.', 'error');
      return;
    }
    this.playingId = item._id;
    this.contentSvc.play(item._id).subscribe({
      next: (res) => {
        this.playingId = null;
        if (this.user) this.user.credits = res.credits;
        localStorage.setItem('canal11_user', JSON.stringify(this.user));

        if (item.urlType === 'Drive') {
          this.currentContent = item;
          const embedUrl = this.convertDriveUrl(item.url);
          this.safeDriveUrl = this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
          this.iframeLoaded = false;
          this.showModal = true;
        } else {
          window.open(item.url, '_blank');
          this.showAlert('Abriendo contenido en nueva pestaña...', 'success');
        }
      },
      error: (err) => {
        this.playingId = null;
        this.showAlert(err.error?.message || 'Error al reproducir', 'error');
      },
    });
  }

  convertDriveUrl(url: string): string {
    // Convert any Google Drive share link to embed preview link
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
    // Try direct ID
    const idMatch = url.match(/id=([a-zA-Z0-9_-]+)/);
    if (idMatch) return `https://drive.google.com/file/d/${idMatch[1]}/preview`;
    return url;
  }

  onIframeLoad() {
    this.iframeLoaded = true;
  }

  closeModal() {
    this.showModal = false;
    this.currentContent = null;
    this.safeDriveUrl = null;
    this.iframeLoaded = false;
  }

  copyCode() {
    navigator.clipboard.writeText('CANAL11TV').then(() => {
      this.codeCopied = true;
      this.showAlert('Código CANAL11TV copiado al portapapeles', 'success');
      setTimeout(() => { this.codeCopied = false; }, 2000);
    });
  }

  showAlert(msg: string, type: string) {
    this.alertMsg = msg;
    this.alertType = type;
    setTimeout(() => { this.alertMsg = ''; }, 3500);
  }

  logout() {
    this.auth.logout();
  }
}
