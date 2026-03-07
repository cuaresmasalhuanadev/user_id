import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand">
          <span class="logo-icon">📺</span>
          <span class="logo-text">CANAL <span class="logo-num">11</span> TV</span>
          <span class="beta-badge">BETA</span>
        </div>
        <h2>Iniciar Sesión</h2>
        <p class="subtitle">Accede a todo el contenido</p>

        <div *ngIf="errorMsg" class="alert alert-error">{{ errorMsg }}</div>

        <form (ngSubmit)="onLogin()" #loginForm="ngForm">
          <div class="field">
            <label>Correo Electrónico</label>
            <input type="email" [(ngModel)]="email" name="email" placeholder="tu@correo.com" required autocomplete="email"/>
          </div>
          <div class="field">
            <label>Contraseña</label>
            <div class="input-pass">
              <input [type]="showPass ? 'text' : 'password'" [(ngModel)]="password" name="password" placeholder="••••••••" required autocomplete="current-password"/>
              <button type="button" class="eye-btn" (click)="showPass = !showPass">{{ showPass ? '🙈' : '👁️' }}</button>
            </div>
          </div>
          <button type="submit" class="btn-submit" [disabled]="loading">
            {{ loading ? 'Ingresando...' : 'Ingresar' }}
          </button>
        </form>

        <p class="switch-link">¿No tienes cuenta? <a routerLink="/register">Regístrate gratis</a></p>
        <a routerLink="/" class="back-home">← Volver al inicio</a>
      </div>
    </div>
  `,
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  email = '';
  password = '';
  errorMsg = '';
  loading = false;
  showPass = false;

  constructor(private auth: AuthService, private router: Router) { }

  onLogin() {
    if (!this.email || !this.password) {
      this.errorMsg = 'Por favor completa todos los campos';
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        // Use setTimeout(0) to ensure localStorage is written before navigation
        setTimeout(() => {
          if (res.user.role === 'admin') this.router.navigateByUrl('/admin');
          else this.router.navigateByUrl('/watch');
        }, 0);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Error al iniciar sesión';
      },
    });
  }
}
