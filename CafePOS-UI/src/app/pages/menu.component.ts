import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-menu',
  imports: [CommonModule],
  template: `
  <div class="menu-container">
    <header>
      <h2>☕ Bienvenue chez {{ cafeName }}</h2>
      <p>Sélectionnez vos produits 👇</p>
    </header>

    <!-- 🕓 Chargement -->
    <div *ngIf="!products.length" class="loading">Chargement du menu...</div>

    <!-- 🧃 Grille des produits -->
    <div class="product-grid" *ngIf="paginatedProducts.length">
      <div *ngFor="let p of paginatedProducts" class="product-card" (click)="addToCart(p)">
        <img [src]="p.imageUrl || 'assets/no-image.png'" alt="{{ p.name }}">
        <div class="info">
          <b>{{ p.name }}</b>
          <small>{{ p.category }}</small>
          <h3>{{ p.price | number:'1.3-3' }} TND</h3>
        </div>
      </div>
    </div>

    <!-- 📄 Pagination -->
    <div class="pagination" *ngIf="totalPages > 1">
      <button class="page-btn" [disabled]="currentPage === 1" (click)="prevPage()">⬅️</button>
      <span>Page {{ currentPage }} / {{ totalPages }}</span>
      <button class="page-btn" [disabled]="currentPage === totalPages" (click)="nextPage()">➡️</button>
    </div>

    <!-- 🧾 Panier -->
    <div class="cart" *ngIf="cart.length > 0">
      <h3>🧾 Votre commande</h3>
      <div *ngFor="let i of cart" class="cart-item">
        <span>{{ i.name }}</span>
        <span>{{ i.qty }} × {{ i.price | number:'1.3-3' }}</span>
        <span>{{ i.qty * i.price | number:'1.3-3' }} TND</span>
      </div>
      <hr>
      <h4>Total : {{ getTotal() | number:'1.3-3' }} TND</h4>
      <button class="btn" (click)="confirmSend()">✅ Envoyer la commande</button>
    </div>

    <!-- ✅ Boîte de confirmation -->
    <div *ngIf="confirmVisible" class="overlay">
      <div class="confirm-box">
        <h3>Confirmer votre commande ?</h3>
        <p>Total : <b>{{ getTotal() | number:'1.3-3' }} TND</b></p>
        <button class="btn" (click)="sendOrder()">✅ Oui, envoyer</button>
        <button class="btn cancel" (click)="confirmVisible = false">❌ Annuler</button>
      </div>
    </div>

    <!-- 🟢 Succès -->
    <div *ngIf="success" class="overlay">
      <div class="confirm-box">
        <h3>✅ Commande envoyée !</h3>
        <p>Merci pour votre achat au <b>{{ cafeName }}</b> ☕</p>
        <small>💡 Elle sera validée par le serveur très bientôt.</small>
        <button class="btn" (click)="success = false">OK</button>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .menu-container { padding:15px; background:#f9f5f1; font-family:'Poppins',sans-serif; min-height:100vh; }
    header { text-align:center; margin-bottom:20px; }
    .loading { text-align:center; color:#888; margin-top:20px; }

    /* 🧃 Produits */
    .product-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:12px; }
    .product-card { background:#fff; border-radius:10px; overflow:hidden; box-shadow:0 2px 6px rgba(0,0,0,0.1);
                    cursor:pointer; transition:transform 0.2s; }
    .product-card:hover { transform:scale(1.05); }
    .product-card img { width:100%; height:120px; object-fit:cover; }
    .info { padding:8px; text-align:center; }
    .info h3 { color:#c1a57b; margin:6px 0; }

    /* 📄 Pagination */
    .pagination {
      display:flex;
      align-items:center;
      justify-content:center;
      margin:15px 0;
      gap:10px;
      font-weight:600;
    }
    .page-btn {
      background:#c1a57b;
      color:white;
      border:none;
      padding:6px 12px;
      border-radius:6px;
      cursor:pointer;
      transition:background 0.2s;
    }
    .page-btn:disabled {
      opacity:0.5;
      cursor:not-allowed;
    }
    .page-btn:hover:not(:disabled) {
      background:#9c7b50;
    }

    /* 🧾 Panier */
    .cart { margin-top:20px; background:white; border-radius:10px; padding:15px;
            box-shadow:0 0 8px rgba(0,0,0,0.1); }
    .cart-item { display:flex; justify-content:space-between; padding:4px 0; font-size:14px; }

    /* 🧠 Boutons */
    .btn { background:#c1a57b; color:#fff; border:none; padding:10px; border-radius:8px; width:100%;
           cursor:pointer; font-weight:600; margin-top:6px; transition:background 0.2s; }
    .btn:hover { background:#9c7b50; }
    .btn.cancel { background:#888; }

    /* ✅ Overlays */
    .overlay { position:fixed; inset:0; background:rgba(0,0,0,0.5);
               display:flex; align-items:center; justify-content:center; z-index:999; }
    .confirm-box { background:#fff; padding:25px; border-radius:10px; text-align:center; box-shadow:0 3px 8px rgba(0,0,0,0.2); }
  `]
})
export class MenuComponent implements OnInit {
  api = 'http://localhost:5000/api';
  cafeId!: number;
  cafeName = '';
  products: any[] = [];
  paginatedProducts: any[] = [];
  cart: any[] = [];
  success = false;
  confirmVisible = false;

  // 🧩 Pagination
  currentPage = 1;
  pageSize = 6;
  totalPages = 1;

  constructor(private http: HttpClient, private route: ActivatedRoute) {}

  ngOnInit() {
    this.cafeId = +this.route.snapshot.paramMap.get('cafeId')!;
    this.loadCafe();
    this.loadProducts();
  }

  loadCafe() {
    this.http.get<any>(`${this.api}/cafes/${this.cafeId}`).subscribe(c => this.cafeName = c.name);
  }

  loadProducts() {
    this.http.get<any[]>(`${this.api}/products?cafeId=${this.cafeId}`).subscribe(d => {
      this.products = d;
      this.totalPages = Math.ceil(this.products.length / this.pageSize);
      this.updatePage();
    });
  }

  updatePage() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedProducts = this.products.slice(start, end);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePage();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePage();
    }
  }

  addToCart(p: any) {
    const existing = this.cart.find(i => i.id === p.id);
    if (existing) existing.qty++;
    else this.cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
  }

  getTotal() {
    return this.cart.reduce((s, i) => s + i.price * i.qty, 0);
  }

  confirmSend() {
    if (this.cart.length === 0) return alert('Aucun article sélectionné');
    this.confirmVisible = true;
  }

  sendOrder() {
    const order = {
      cafeId: this.cafeId,
      fromClient: true,
      isApproved: false,
      items: this.cart.map(i => ({
        productId: i.id,
        quantity: i.qty,
        price: i.price
      }))
    };

    this.http.post(`${this.api}/orders`, order).subscribe(() => {
      this.success = true;
      this.confirmVisible = false;
      this.cart = [];
    });
  }
}
