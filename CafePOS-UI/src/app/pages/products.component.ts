import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CafeService } from '../services/cafe.service';

type Product = {
  id?: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageUrl?: string;
  cafeId?: number;
};

@Component({
  standalone: true,
  selector: 'app-products',
  imports: [CommonModule, FormsModule],
  template: `
  <div class="card">
    <h2>🛒 Produits — {{ cafeName || 'Aucun café sélectionné' }}</h2>

    <!-- ⚠️ Si aucun café n'est choisi -->
    <div *ngIf="!cafeId" style="color:red;margin-bottom:10px">
      ⚠️ Veuillez d’abord sélectionner un café dans la page “Café & Logo”.
    </div>

    <!-- ✅ Formulaire -->
    <form *ngIf="cafeId" (ngSubmit)="save()" class="grid">
      <input [(ngModel)]="form.name" name="name" placeholder="Nom" class="input" required>
      <input [(ngModel)]="form.category" name="category" placeholder="Catégorie" class="input">
      <input [(ngModel)]="form.price" name="price" type="number" step="0.001" placeholder="Prix (TND)" class="input">
      <input [(ngModel)]="form.stock" name="stock" type="number" placeholder="Stock" class="input">
      <input [(ngModel)]="form.imageUrl" name="imageUrl" placeholder="URL de l’image (ex: assets/cafe.jpg)" class="input">

      <button class="btn" type="submit">{{ form.id ? '💾 Modifier' : '➕ Ajouter' }}</button>
      <button class="btn" type="button" (click)="reset()">Annuler</button>
    </form>

    <!-- ✅ Tableau -->
    <table *ngIf="cafeId && pagedProducts.length > 0; else empty">
      <thead>
        <tr>
          <th>#</th>
          <th>Image</th>
          <th>Nom</th>
          <th>Catégorie</th>
          <th>Prix</th>
          <th>Stock</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let p of pagedProducts; let i = index">
          <td>{{ (page - 1) * pageSize + i + 1 }}</td>
          <td><img [src]="p.imageUrl || 'assets/no-image.png'" width="50" height="50" style="border-radius:8px"></td>
          <td>{{ p.name }}</td>
          <td>{{ p.category }}</td>
          <td><b>{{ p.price | number:'1.3-3' }}</b> TND</td>
          <td>{{ p.stock }}</td>
          <td>
            <button class="btn" (click)="edit(p)">✏️</button>
            <button class="btn" (click)="remove(p.id!)">🗑️</button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- 🚫 Aucun produit -->
    <ng-template #empty>
      <div style="opacity:0.6;text-align:center;margin-top:15px">
        Aucun produit enregistré pour ce café.
      </div>
    </ng-template>

    <!-- 📄 Pagination -->
    <div *ngIf="products.length > pageSize" class="pagination">
      <button (click)="prevPage()" [disabled]="page === 1">◀</button>
      <span>Page {{ page }} / {{ totalPages }}</span>
      <button (click)="nextPage()" [disabled]="page === totalPages">▶</button>
    </div>
  </div>
  `,
  styles: [`
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: center;
      vertical-align: middle;
    }
    th {
      background: #f8f6f2;
    }

    .pagination {
      text-align: center;
      margin-top: 10px;
    }
    .pagination button {
      background: #c1a57b;
      color: white;
      border: none;
      padding: 4px 10px;
      margin: 0 5px;
      border-radius: 5px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .pagination button:hover:not([disabled]) {
      background: #a78863;
    }
    .pagination button[disabled] {
      background: #ddd;
      cursor: not-allowed;
    }
  `]
})
export class ProductsComponent implements OnInit {
  api = 'http://localhost:5000/api/products';
  products: Product[] = [];
  pagedProducts: Product[] = [];
  form: Product = { name: '', category: '', price: 0, stock: 0 };
  cafeId: number | null = null;
  cafeName: string | null = null;

  // 📄 Pagination
  page = 1;
  pageSize = 5;
  totalPages = 1;

  constructor(private http: HttpClient, private cafeService: CafeService) {}

  ngOnInit() {
    const cafe = this.cafeService.getCafe();
    if (cafe) {
      this.cafeId = cafe.id;
      this.cafeName = cafe.name;
      this.load();
    } else {
      alert('⚠️ Aucun café sélectionné. Va dans “Café & Logo” pour en choisir un.');
    }
  }

  load() {
    if (!this.cafeId) return;
    this.http.get<Product[]>(`${this.api}?cafeId=${this.cafeId}`).subscribe({
      next: data => {
        this.products = data;
        this.updatePagination();
      },
      error: err => console.error('Erreur chargement produits', err)
    });
  }

  save() {
    if (!this.cafeId) return alert("⚠️ Sélectionnez un café avant d’ajouter un produit.");
    this.form.cafeId = this.cafeId;

    const request = this.form.id
      ? this.http.put(`${this.api}/${this.form.id}`, this.form)
      : this.http.post(this.api, this.form);

    request.subscribe(() => {
      this.load();
      this.reset();
      alert(this.form.id ? '✅ Produit modifié' : '✅ Produit ajouté');
    });
  }

  edit(p: Product) { this.form = { ...p }; }

  remove(id: number) {
    if (confirm('Supprimer ce produit ?')) {
      this.http.delete(`${this.api}/${id}`).subscribe(() => this.load());
    }
  }

  reset() { this.form = { name: '', category: '', price: 0, stock: 0 }; }

  /** 🧭 Pagination */
  updatePagination() {
    this.totalPages = Math.ceil(this.products.length / this.pageSize);
    const start = (this.page - 1) * this.pageSize;
    this.pagedProducts = this.products.slice(start, start + this.pageSize);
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
