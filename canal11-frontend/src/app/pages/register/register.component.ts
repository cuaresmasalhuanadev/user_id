import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

const COUNTRY_CODES = [
  { code: '+51', flag: '🇵🇪', name: 'Perú' },
  { code: '+1', flag: '🇺🇸', name: 'EE.UU.' },
  { code: '+52', flag: '🇲🇽', name: 'México' },
  { code: '+54', flag: '🇦🇷', name: 'Argentina' },
  { code: '+55', flag: '🇧🇷', name: 'Brasil' },
  { code: '+56', flag: '🇨🇱', name: 'Chile' },
  { code: '+57', flag: '🇨🇴', name: 'Colombia' },
  { code: '+58', flag: '🇻🇪', name: 'Venezuela' },
  { code: '+591', flag: '🇧🇴', name: 'Bolivia' },
  { code: '+593', flag: '🇪🇨', name: 'Ecuador' },
  { code: '+595', flag: '🇵🇾', name: 'Paraguay' },
  { code: '+598', flag: '🇺🇾', name: 'Uruguay' },
  { code: '+34', flag: '🇪🇸', name: 'España' },
  { code: '+44', flag: '🇬🇧', name: 'Reino Unido' },
  { code: '+33', flag: '🇫🇷', name: 'Francia' },
  { code: '+49', flag: '🇩🇪', name: 'Alemania' },
  { code: '+39', flag: '🇮🇹', name: 'Italia' },
  { code: '+351', flag: '🇵🇹', name: 'Portugal' },
  { code: '+81', flag: '🇯🇵', name: 'Japón' },
  { code: '+86', flag: '🇨🇳', name: 'China' },
];

@Component({
  selector: 'app-register',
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
        <h2>Crear Cuenta</h2>
        <p class="subtitle">Obtén 10 créditos gratis al registrarte 🎉</p>

        <div *ngIf="errorMsg" class="alert alert-error">{{ errorMsg }}</div>
        <div *ngIf="successMsg" class="alert alert-success">{{ successMsg }}</div>

        <form (ngSubmit)="onRegister()" #regForm="ngForm">
          <div class="field">
            <label>Nombre Completo</label>
            <input type="text" [(ngModel)]="name" name="name" placeholder="Tu nombre completo" required/>
          </div>

          <div class="field">
            <label>Correo Electrónico</label>
            <input type="email" [(ngModel)]="email" name="email" placeholder="tu@correo.com" required autocomplete="email"
              (blur)="validateEmail()"/>
            <span *ngIf="emailError" class="field-error">{{ emailError }}</span>
          </div>

          <div class="field">
            <label>Número de Teléfono</label>
            <div class="phone-group">
              <select [(ngModel)]="countryCode" name="countryCode" class="country-select">
                <option *ngFor="let c of countryCodes" [value]="c.code">{{ c.flag }} {{ c.code }} {{ c.name }}</option>
              </select>
              <input type="tel" [(ngModel)]="phone" name="phone" placeholder="987654321" required
                (blur)="validatePhone()"/>
            </div>
            <span *ngIf="phoneError" class="field-error">{{ phoneError }}</span>
          </div>

          <div class="field">
            <label>Contraseña</label>
            <div class="input-pass">
              <input [type]="showPass ? 'text' : 'password'" [(ngModel)]="password" name="password"
                placeholder="Mínimo 6 caracteres" required autocomplete="new-password"/>
              <button type="button" class="eye-btn" (click)="showPass = !showPass">{{ showPass ? '🙈' : '👁️' }}</button>
            </div>
          </div>

          <div class="credits-info">
            🎁 Recibirás <strong>10 créditos gratis</strong> · Cada reproducción cuesta 1 crédito
          </div>

          <button type="submit" class="btn-submit" [disabled]="loading">
            {{ loading ? 'Creando cuenta...' : '🚀 Crear Cuenta Gratis' }}
          </button>
        </form>

        <p class="switch-link">¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p>
        <a routerLink="/" class="back-home">← Volver al inicio</a>
      </div>
    </div>
  `,
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent {
  name = '';
  email = '';
  phone = '';
  countryCode = '+51';
  password = '';
  errorMsg = '';
  successMsg = '';
  loading = false;
  showPass = false;
  emailError = '';
  phoneError = '';
  countryCodes = COUNTRY_CODES;

  constructor(private auth: AuthService, private router: Router) { }

  validateEmail() {
    const re = /^\S+@\S+\.\S+$/;
    this.emailError = re.test(this.email) ? '' : 'Correo inválido';
  }

  validatePhone() {
    const re = /^\d{6,15}$/;
    this.phoneError = re.test(this.phone) ? '' : 'Solo dígitos, entre 6 y 15 caracteres';
  }

  onRegister() {
    this.validateEmail();
    this.validatePhone();
    if (this.emailError || this.phoneError) return;
    if (!this.name || !this.email || !this.phone || !this.password) {
      this.errorMsg = 'Por favor completa todos los campos';
      return;
    }
    if (this.password.length < 6) {
      this.errorMsg = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    this.auth.register({
      name: this.name, email: this.email,
      phone: this.phone, countryCode: this.countryCode,
      password: this.password,
    }).subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = '¡Registro exitoso! Redirigiendo...';
        setTimeout(() => this.router.navigateByUrl('/watch'), 800);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Error al registrarse';
      },
    });
  }
}
