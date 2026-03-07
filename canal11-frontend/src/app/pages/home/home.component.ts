import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [RouterLink],
    template: `
    <div class="home">
      <!-- Navbar -->
      <nav class="navbar">
        <div class="nav-brand">
          <span class="logo-icon">📺</span>
          <span class="logo-text">CANAL <span class="logo-num">11</span> TV</span>
          <span class="beta-badge">BETA</span>
        </div>
        <div class="nav-actions">
          <a routerLink="/login" class="btn btn-outline">Iniciar Sesión</a>
          <a routerLink="/register" class="btn btn-primary">Registrarse</a>
        </div>
      </nav>

      <!-- Hero -->
      <section class="hero">
        <div class="hero-overlay"></div>
        <div class="hero-content">
          <div class="hero-badge">🌟 Plataforma Oficial</div>
          <h1>Bienvenido a <br><span class="gradient-text">Canal 11 TV</span></h1>
          <p>Disfruta películas, series, novelas, conciertos, documentales y más en un solo lugar. Regístrate y obtén <strong>10 créditos gratis</strong> para empezar.</p>
          <div class="hero-actions">
            <a routerLink="/register" class="btn btn-primary btn-lg">
              🚀 Comenzar Gratis
            </a>
            <a routerLink="/login" class="btn btn-ghost btn-lg">
              Ingresar →
            </a>
          </div>
          <div class="hero-credits-info">
            <div class="credit-chip">🎬 10 Créditos Gratis al Registrarte</div>
            <div class="credit-chip">🎯 1 Crédito = 1 Reproducción</div>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section class="features">
        <h2>Todo en un solo lugar</h2>
        <div class="features-grid">
          <div class="feature-card">
            <span class="feature-icon">📡</span>
            <h3>Canales</h3>
            <p>Transmisiones en vivo 24/7</p>
          </div>
          <div class="feature-card">
            <span class="feature-icon">🎬</span>
            <h3>Películas</h3>
            <p>Los últimos estrenos y clásicos</p>
          </div>
          <div class="feature-card">
            <span class="feature-icon">📺</span>
            <h3>Series</h3>
            <p>Temporadas completas</p>
          </div>
          <div class="feature-card">
            <span class="feature-icon">🎵</span>
            <h3>Conciertos</h3>
            <p>Los mejores shows en vivo</p>
          </div>
          <div class="feature-card">
            <span class="feature-icon">💕</span>
            <h3>Novelas</h3>
            <p>Dramas y telenovelas</p>
          </div>
          <div class="feature-card">
            <span class="feature-icon">🎭</span>
            <h3>Documentales</h3>
            <p>Contenido educativo premium</p>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta">
        <h2>¿Listo para empezar?</h2>
        <p>Crea tu cuenta gratis y recibe <strong>10 créditos</strong> de bienvenida</p>
        <a routerLink="/register" class="btn btn-primary btn-lg">Registrarme Gratis</a>
      </section>

      <footer class="footer">
        <p>© 2026 Canal 11 TV · BETA v1.0 · Todos los derechos reservados</p>
      </footer>
    </div>
  `,
    styleUrls: ['./home.component.css'],
})
export class HomeComponent { }
