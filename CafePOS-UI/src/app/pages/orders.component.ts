import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CafeService } from '../services/cafe.service';

@Component({
  standalone: true,
  selector: 'app-orders',
  imports: [CommonModule, FormsModule],
  template: `
  <div class="card">
    <h2>🧾 Historique des ventes — {{ cafeName }}</h2>

    <!-- 🔍 Filtres rapides -->
    <div class="filters">
      <button class="btn" [class.active]="filter === 'today'" (click)="applyFilter('today')">Aujourd’hui</button>
      <button class="btn" [class.active]="filter === 'week'" (click)="applyFilter('week')">Cette semaine</button>
      <button class="btn" [class.active]="filter === 'month'" (click)="applyFilter('month')">Ce mois</button>
      <button class="btn" [class.active]="filter === 'all'" (click)="applyFilter('all')">Toutes</button>
    </div>

    <!-- 📋 Tableau des commandes -->
    <table *ngIf="pagedOrders.length > 0; else empty">
      <thead>
        <tr>
          <th>#</th>
          <th>Date</th>
          <th>Total (TND)</th>
          <th>Détails</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let o of pagedOrders; let idx = index">
          <td>{{ (page - 1) * pageSize + idx + 1 }}</td>
          <td>{{ o.date | date:'short' }}</td>
          <td><b>{{ o.total | number:'1.3-3' }}</b></td>
          <td>
            <ul class="details">
              <li *ngFor="let i of o.items">
                {{ i.product?.name }} × {{ i.quantity }}
                <span class="price">— {{ (i.price * i.quantity) | number:'1.3-3' }} TND</span>
              </li>
            </ul>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- 🚫 Aucun résultat -->
    <ng-template #empty>
      <div style="opacity:0.6;text-align:center;margin-top:15px">
        Aucune commande pour la période sélectionnée.
      </div>
    </ng-template>

    <!-- 📄 Pagination -->
    <div *ngIf="filteredOrders.length > pageSize" class="pagination">
      <button (click)="prevPage()" [disabled]="page === 1">◀</button>
      <span>Page {{ page }} / {{ totalPages }}</span>
      <button (click)="nextPage()" [disabled]="page === totalPages">▶</button>
    </div>

    <!-- 📊 Statistiques dynamiques -->
    <div *ngIf="stats" class="stats">
      <h3>📊 Statistiques — {{ getFilterLabel() }}</h3>

      <ng-container [ngSwitch]="filter">
        <p *ngSwitchCase="'today'">
          Recette d’aujourd’hui : <b>{{ stats.today | number:'1.3-3' }}</b> TND
        </p>
        <p *ngSwitchCase="'week'">
          Recette de la semaine : <b>{{ stats.week | number:'1.3-3' }}</b> TND
        </p>
        <p *ngSwitchCase="'month'">
          Recette du mois : <b>{{ stats.month | number:'1.3-3' }}</b> TND
        </p>
        <p *ngSwitchCase="'all'">
          Total annuel : <b>{{ stats.year | number:'1.3-3' }}</b> TND
        </p>
      </ng-container>
    </div>
  </div>
  `,
  styles: [`
    .filters { display:flex; gap:10px; margin-bottom:10px; flex-wrap: wrap; }
    .btn {
      background:#eee; border:none; padding:6px 12px; border-radius:6px;
      cursor:pointer; transition:0.2s;
    }
    .btn:hover { background:#ddd; }
    .btn.active { background:#c1a57b; color:white; font-weight:bold; }
    table { width:100%; border-collapse:collapse; margin-top:10px; }
    th, td { border:1px solid #ddd; padding:8px; text-align:center; vertical-align:middle; }
    .details { list-style:none; margin:0; padding:0; text-align:left; }
    .details li { padding:2px 0; display:flex; justify-content:space-between; }
    .price { font-weight:600; color:#5a4632; }
    .pagination { text-align:center; margin-top:10px; }
    .pagination button { background:#c1a57b; color:white; border:none; padding:4px 10px; margin:0 5px; border-radius:5px; cursor:pointer; }
    .stats {
      margin-top:25px; 
      background:#fff7ed; 
      border-left:4px solid #c1a57b; 
      padding:10px 16px; 
      border-radius:8px; 
      font-size:15px;
    }
    .stats b { color:#5a4632; }
  `]
})
export class OrdersComponent implements OnInit {
  api = 'http://localhost:5000/api/orders';
  orders: any[] = [];
  filteredOrders: any[] = [];
  pagedOrders: any[] = [];
  stats: any;
  cafeId?: number;
  cafeName?: string;

  page = 1;
  pageSize = 4;
  totalPages = 1;

  // 👇 Par défaut, on démarre sur "Aujourd’hui"
  filter: 'today' | 'week' | 'month' | 'all' = 'today';

  constructor(private http: HttpClient, private cafeService: CafeService) {}

  ngOnInit() {
    const cafe = this.cafeService.getCafe();
    if (cafe) {
      this.cafeId = cafe.id;
      this.cafeName = cafe.name;
      this.load();
    }
  }

  getFilterLabel() {
    switch (this.filter) {
      case 'today': return 'Aujourd’hui';
      case 'week': return 'Cette semaine';
      case 'month': return 'Ce mois';
      default: return 'Toutes les ventes';
    }
  }

  load() {
    this.http.get<any[]>(`${this.api}?cafeId=${this.cafeId}`).subscribe({
      next: data => {
        this.orders = data;
        this.applyFilter(this.filter); // 👈 applique le filtre actuel (aujourd’hui par défaut)
      },
      error: err => console.error('Erreur chargement commandes', err)
    });

    this.http.get<any>(`${this.api}/stats?cafeId=${this.cafeId}`).subscribe({
      next: s => this.stats = s,
      error: err => console.error('Erreur stats', err)
    });
  }

  applyFilter(type: 'today' | 'week' | 'month' | 'all') {
    this.filter = type;
    const now = new Date();

    this.filteredOrders = this.orders.filter(o => {
      const d = new Date(o.date);
      const diffDays = (now.getTime() - d.getTime()) / (1000 * 3600 * 24);

      switch (type) {
        case 'today': return d.toDateString() === now.toDateString();
        case 'week': return diffDays <= 7;
        case 'month': return diffDays <= 31;
        default: return true;
      }
    });

    this.page = 1;
    this.updatePagination();
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredOrders.length / this.pageSize);
    const start = (this.page - 1) * this.pageSize;
    this.pagedOrders = this.filteredOrders.slice(start, start + this.pageSize);
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.updatePagination();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.updatePagination();
    }
  }
}
