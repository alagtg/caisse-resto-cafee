import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CafeService } from './services/cafe.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <!-- 🔝 HEADER GLOBAL (masqué sur la route /menu/:id) -->
    <header class="header" *ngIf="!isMenuPage">
      <!-- 🏪 Logo et nom du café -->
      <div class="brand" *ngIf="cafe; else noCafe" [class.fade]="animate">
        <img [src]="getLogoUrl()" alt="logo" class="logo">
        <div class="brand-info">
          <h1>{{ cafe.name }}</h1>
          <small>{{ cafe.description || 'Système POS Café' }}</small>
        </div>
      </div>

      <ng-template #noCafe>
        <div class="brand">
          <img src="assets/logo.svg" class="logo">
          <div class="brand-info">
            <h1>Aucun café configuré</h1>
          </div>
        </div>
      </ng-template>

      <!-- 🔗 Navigation -->
      <nav class="nav">
        <a routerLink="/Dashboard" routerLinkActive="active">🏠<br><small>Dashboard</small></a>
        <a routerLink="/products" routerLinkActive="active">🛒<br><small>Produits</small></a>
        <a routerLink="/orders" routerLinkActive="active">🧾<br><small>Commandes</small></a>
        <a routerLink="/cafe" routerLinkActive="active">🏷️<br><small>Café & Logo</small></a>
      </nav>

      <!-- 🏷️ Version -->
      <div class="badge">v1.0</div>
    </header>

    <!-- 🧱 CONTENU PRINCIPAL -->
    <main class="container" [class.fullscreen]="isMenuPage">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    /* HEADER PRINCIPAL */
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #f9f6f2;
      border-bottom: 1px solid #e4d7c7;
      padding: 6px 16px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.05);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    /* LOGO + INFOS */
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      transition: all 0.3s ease;
    }
    .brand.fade {
      opacity: 0;
      transform: scale(0.9);
    }
    .logo {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid #c1a57b;
    }
    .brand-info h1 {
      margin: 0;
      font-size: 17px;
      color: #9c7b50;
    }
    .brand-info small {
      font-size: 12px;
      color: #6f6253;
    }

    /* NAVIGATION */
    .nav {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    .nav a {
      text-decoration: none;
      color: #4b3d2c;
      text-align: center;
      font-size: 13px;
      font-weight: 500;
      padding: 4px 6px;
      border-radius: 6px;
      transition: background 0.2s;
      line-height: 1.2;
    }
    .nav a:hover {
      background: #f1eae3;
    }
    .nav a.active {
      background: #c1a57b;
      color: white;
    }

    /* BADGE VERSION */
    .badge {
      background: #c1a57b;
      color: white;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: bold;
    }

    /* CONTENEUR PRINCIPAL */
    .container {
      padding: 16px 24px;
      max-width: 1400px;
      margin: auto;
      transition: all 0.3s;
    }

    /* MODE MENU PLEIN ÉCRAN */
    .container.fullscreen {
      padding: 0;
      max-width: 100%;
    }

    /* RESPONSIVE */
    @media (max-width: 900px) {
      .header { flex-wrap: wrap; justify-content: center; gap: 10px; }
      .nav { gap: 10px; flex-wrap: wrap; }
      .logo { width: 40px; height: 40px; }
    }
  `]
})
export class AppComponent implements OnInit {
  cafe: any;
  animate = false;
  isMenuPage = false; // ✅ savoir si on est sur /menu

  constructor(private cafeService: CafeService, private router: Router) {}

  ngOnInit() {
    // 🔄 Détection de la route actuelle
    this.router.events.subscribe(() => {
      this.isMenuPage = this.router.url.startsWith('/menu/');
    });

    // 🔄 Mise à jour du café
    this.cafeService.cafe$.subscribe(cafe => {
      this.animate = true;
      setTimeout(() => {
        this.cafe = cafe;
        this.animate = false;
      }, 150);
    });
  }

  getLogoUrl() {
    if (!this.cafe?.logoUrl) return 'assets/logo.svg';
    return `${this.cafe.logoUrl}?v=${Date.now()}`;
  }
}
