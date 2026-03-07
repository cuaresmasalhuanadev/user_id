import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { UsersService } from '../../../services/users.service';

const PACKAGES = [
  { id: 'pkg_50', label: '50 Créditos', credits: 50, price: 5, currency: 'S/', color: '#4ade80' },
  { id: 'pkg_100', label: '100 Créditos', credits: 100, price: 10, currency: 'S/', color: '#60a5fa' },
  { id: 'pkg_200', label: '200 Créditos', credits: 200, price: 20, currency: 'S/', color: '#a78bfa' },
  { id: 'pkg_unlimited', label: '♾ Ilimitado', credits: 999999, price: 30, currency: 'S/', color: '#f43f5e', unlimited: true },
];

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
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
          <a routerLink="/admin/add" class="nav-item">➕ Agregar</a>
          <a routerLink="/admin/users" class="nav-item active">👥 Usuarios</a>
        </nav>
        <button class="btn-logout" (click)="logout()">🚪 Cerrar Sesión</button>
      </aside>

      <!-- Main Content -->
      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1>Gestión de Usuarios</h1>
            <p>{{ users.length }} usuario(s) registrados</p>
          </div>
        </div>

        <div *ngIf="alertMsg" class="toast" [class.toast-error]="alertType === 'error'" [class.toast-success]="alertType === 'success'">{{ alertMsg }}</div>
        <div *ngIf="loading" class="loading-state"><div class="spinner"></div></div>

        <div *ngIf="!loading" class="main-layout">
          <!-- Users Table -->
          <div class="table-section">
            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Teléfono</th>
                    <th>Créditos</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let user of users"
                      [class.row-inactive]="!user.active"
                      [class.row-selected]="historyUserId === user._id"
                      (click)="loadHistory(user)">
                    <td>
                      <div class="user-cell">
                        <div class="user-avatar">{{ user.name.charAt(0).toUpperCase() }}</div>
                        <span>{{ user.name }}</span>
                      </div>
                    </td>
                    <td class="td-muted">{{ user.email }}</td>
                    <td class="td-muted">{{ user.countryCode }} {{ user.phone }}</td>
                    <td>
                      <div class="credits-cell">
                        <span class="credit-val" [class.credit-unlimited]="user.credits >= 999999">
                          {{ user.credits >= 999999 ? '♾ Ilimitado' : '⚡ ' + user.credits }}
                        </span>
                        <button *ngIf="user.role !== 'admin'" class="btn-pkg" (click)="openPackageModal(user); $event.stopPropagation()" title="Asignar paquete">💳</button>
                      </div>
                    </td>
                    <td><span class="role-badge" [class.role-admin]="user.role === 'admin'">{{ user.role }}</span></td>
                    <td>
                      <span class="status-badge" [class.status-active]="user.active" [class.status-inactive]="!user.active">
                        {{ user.active ? '✅ Activo' : '🔴 Inactivo' }}
                      </span>
                    </td>
                    <td>
                      <button *ngIf="user.role !== 'admin'" class="btn-toggle"
                        [class.btn-activate]="!user.active" [class.btn-deactivate]="user.active"
                        (click)="toggleUser(user._id); $event.stopPropagation()" [disabled]="togglingId === user._id">
                        {{ togglingId === user._id ? '...' : (user.active ? '🔴 Desact.' : '✅ Activar') }}
                      </button>
                      <span *ngIf="user.role === 'admin'" class="admin-lock">🔒 Admin</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- History Panel -->
          <div class="history-panel" [class.panel-visible]="historyUserId">
            <div *ngIf="historyUserId" class="history-content">
              <div class="history-header">
                <h3>📋 Historial de Créditos</h3>
                <p class="history-user">{{ historyUserName }}</p>
                <button class="history-close" (click)="closeHistory()">✕</button>
              </div>

              <div *ngIf="historyLoading" class="history-loading">
                <div class="spinner-sm"></div>
              </div>

              <div *ngIf="!historyLoading && history.length === 0" class="history-empty">
                <p>Sin registros de créditos</p>
              </div>

              <div *ngIf="!historyLoading" class="history-list">
                <div *ngFor="let h of history" class="history-item">
                  <div class="history-item-header">
                    <span class="history-pkg">{{ h.packageLabel }}</span>
                    <span class="history-price">{{ h.currency }}{{ h.price }}</span>
                  </div>
                  <div class="history-meta">
                    <span>🔑 Oper: <strong>{{ h.operationCode }}</strong></span>
                    <span>📅 {{ h.createdAt | date:'dd/MM/yy HH:mm' }}</span>
                  </div>
                  <div class="history-admin" *ngIf="h.assignedBy">
                    Asignó: {{ h.assignedBy.name }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Package Modal -->
    <div *ngIf="showPackageModal" class="modal-overlay" (click)="closePackageModal()">
      <div class="pkg-modal" (click)="$event.stopPropagation()">
        <div class="pkg-modal-header">
          <div>
            <h3>Asignar Paquete de Créditos</h3>
            <p>{{ selectedUser?.name }}</p>
          </div>
          <button class="modal-close" (click)="closePackageModal()">✕</button>
        </div>

        <div class="pkg-grid">
          <button *ngFor="let pkg of packages" class="pkg-card"
            [class.pkg-selected]="selectedPackageId === pkg.id"
            (click)="selectedPackageId = pkg.id"
            [style.--pkg-color]="pkg.color">
            <div class="pkg-credits">{{ pkg.label }}</div>
            <div class="pkg-price">{{ pkg.currency }}{{ pkg.price }}</div>
            <div class="pkg-desc">
              {{ pkg.unlimited ? 'Acceso ilimitado' : pkg.credits + ' reproducciones' }}
            </div>
          </button>
        </div>

        <!-- Operation Code -->
        <div class="operation-section">
          <label class="op-label">🔑 Código de Operación</label>
          <input type="text" class="op-input"
            [(ngModel)]="operationCode"
            placeholder="Ej: 123456"
            maxlength="10"
            (input)="onOpCodeInput($event)">
          <span class="op-hint" [class.op-valid]="isOpCodeValid()" [class.op-invalid]="operationCode.length > 0 && !isOpCodeValid()">
            {{ operationCode.length }}/10 dígitos (mín. 6)
          </span>
        </div>

        <div class="pkg-modal-footer">
          <button class="btn-cancel-pkg" (click)="closePackageModal()">Cancelar</button>
          <button class="btn-assign-pkg" [disabled]="!selectedPackageId || !isOpCodeValid() || assigning" (click)="assignPackage()">
            {{ assigning ? 'Asignando...' : '✅ Confirmar Asignación' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./users-list.component.css'],
})
export class UsersListComponent implements OnInit {
  users: any[] = [];
  loading = true;
  togglingId: string | null = null;
  alertMsg = '';
  alertType = 'success';
  packages = PACKAGES;

  // Package modal
  showPackageModal = false;
  selectedUser: any = null;
  selectedPackageId: string | null = null;
  operationCode = '';
  assigning = false;

  // History panel
  historyUserId: string | null = null;
  historyUserName = '';
  history: any[] = [];
  historyLoading = false;

  constructor(private auth: AuthService, private usersSvc: UsersService, private router: Router) { }

  ngOnInit() { this.loadUsers(); }

  loadUsers() {
    this.loading = true;
    this.usersSvc.getAll().subscribe({
      next: (data) => { this.users = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  toggleUser(id: string) {
    this.togglingId = id;
    this.usersSvc.toggleActive(id).subscribe({
      next: (res) => {
        this.togglingId = null;
        const idx = this.users.findIndex(u => u._id === id);
        if (idx !== -1) this.users[idx].active = res.user.active;
        this.showAlertMsg(`Usuario ${res.user.active ? 'activado' : 'desactivado'}`, 'success');
      },
      error: (err) => {
        this.togglingId = null;
        this.showAlertMsg(err.error?.message || 'Error', 'error');
      },
    });
  }

  // --- Package Modal ---
  openPackageModal(user: any) {
    this.selectedUser = user;
    this.selectedPackageId = null;
    this.operationCode = '';
    this.showPackageModal = true;
  }

  closePackageModal() {
    this.showPackageModal = false;
    this.selectedUser = null;
    this.selectedPackageId = null;
    this.operationCode = '';
  }

  onOpCodeInput(e: any) {
    this.operationCode = e.target.value.replace(/\D/g, '').slice(0, 10);
  }

  isOpCodeValid(): boolean {
    return /^\d{6,10}$/.test(this.operationCode);
  }

  assignPackage() {
    if (!this.selectedPackageId || !this.selectedUser || !this.isOpCodeValid()) return;
    this.assigning = true;
    this.usersSvc.assignPackage(this.selectedUser._id, this.selectedPackageId, this.operationCode).subscribe({
      next: (res) => {
        this.assigning = false;
        const idx = this.users.findIndex(u => u._id === this.selectedUser._id);
        if (idx !== -1) this.users[idx].credits = res.user.credits;
        this.showAlertMsg(res.message, 'success');
        // Refresh history if viewing this user
        if (this.historyUserId === this.selectedUser._id) {
          this.loadHistory(this.selectedUser);
        }
        this.closePackageModal();
      },
      error: (err) => {
        this.assigning = false;
        this.showAlertMsg(err.error?.message || 'Error al asignar', 'error');
      },
    });
  }

  // --- History Panel ---
  loadHistory(user: any) {
    this.historyUserId = user._id;
    this.historyUserName = user.name;
    this.historyLoading = true;
    this.usersSvc.getHistory(user._id).subscribe({
      next: (data) => { this.history = data; this.historyLoading = false; },
      error: () => { this.history = []; this.historyLoading = false; },
    });
  }

  closeHistory() {
    this.historyUserId = null;
    this.history = [];
  }

  showAlertMsg(msg: string, type: string) {
    this.alertMsg = msg; this.alertType = type;
    setTimeout(() => { this.alertMsg = ''; }, 3500);
  }

  logout() { this.auth.logout(); }
}
