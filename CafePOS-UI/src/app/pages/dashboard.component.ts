import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CafeService } from '../services/cafe.service';

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageUrl?: string;
};

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule],
  template: `
  <div class="dashboard">
    
    <!-- 🧃 PRODUITS -->
    <div class="products">
      <div *ngIf="!cafeId" class="alert">⚠️ Sélectionnez un café d'abord.</div>

      <div *ngIf="cafeId && products.length > 0" class="product-grid">
        <div *ngFor="let p of products" class="product-card" (click)="addToCart(p)">
          <div class="image-container">
            <img [src]="p.imageUrl || 'assets/no-image.png'" alt="{{p.name}}">
          </div>
          <div class="info">
            <b>{{ p.name }}</b>
            <small>{{ p.category }}</small>
            <h3>{{ p.price | number:'1.3-3' }} TND</h3>
            <p class="stock">Stock: {{ p.stock }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 🧾 PANIER -->
    <div class="cart">
      <h2>🧾 Commande</h2>

      <div *ngIf="cart.length === 0" class="empty">Aucun article</div>

      <div *ngIf="cart.length > 0">
        <div *ngFor="let item of cart" class="cart-item">
          <span>{{ item.name }}</span>
          <span>{{ item.qty }} × {{ item.price | number:'1.3-3' }}</span>
          <span>{{ item.qty * item.price | number:'1.3-3' }} TND</span>
        </div>
        <hr>
        <h3>Total : {{ getTotal() | number:'1.3-3' }} TND</h3>

        <button class="btn primary" (click)="finalize()">✅ Enregistrer</button>
        <button class="btn" (click)="print()">🖨️ Imprimer Ticket</button>
      </div>
    </div>
  </div>

  <!-- 🕒 Commandes client en attente -->
  <div class="pending-orders" *ngIf="pendingOrders.length > 0">
    <h2>🕒 Commandes client en attente</h2>

    <div *ngFor="let o of pendingOrders" class="pending-card">
      <h4>Commande #{{ o.id }} — {{ o.date | date:'shortTime' }}</h4>
      <ul>
        <li *ngFor="let i of o.items">
          {{ i.product?.name }} × {{ i.quantity }} → 
          <b>{{ i.price * i.quantity | number:'1.3-3' }} TND</b>
        </li>
      </ul>
      <h4>Total : {{ o.total | number:'1.3-3' }} TND</h4>
      <div class="actions">
        <button class="btn accept" (click)="approveOrder(o.id)">✅ Accepter</button>
        <button class="btn refuse" (click)="rejectOrder(o.id)">❌ Refuser</button>
      </div>
    </div>
  </div>

  <!-- ✅ Message de confirmation -->
  <div class="overlay" *ngIf="showConfirm">
    <div class="confirm-box">
      <h3>✅ Commande enregistrée avec succès</h3>
      <p>Merci pour votre achat au <b>{{ cafeName }}</b> ☕</p>
      <button class="btn" (click)="closeConfirm()">OK</button>
    </div>
  </div>
  `,
  styles: [`
/* 🧱 Structure principale */
.dashboard {
  display: grid;
  grid-template-columns: 3fr 1fr;
  gap: 12px;
  padding: 8px;
}

/* ⚠️ Message d'alerte */
.alert {
  background: #fff3cd;
  color: #856404;
  padding: 6px;
  border-radius: 5px;
  font-size: 12px;
}

/* 🧃 Grille produits */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;
}

.product-card {
  background: #fff;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0,0,0,0.08);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: flex;
  flex-direction: column;
  font-size: 12px;
  height: 150px;
}
.product-card:hover {
  transform: scale(1.03);
  box-shadow: 0 4px 8px rgba(0,0,0,0.12);
}

/* 🖼️ Image */
.image-container {
  width: 100%;
  height: 70px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
}
.image-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Infos produit */
.info {
  padding: 4px;
  text-align: center;
}
.info b {
  display: block;
  font-size: 12px;
  margin-bottom: 2px;
}
.info small {
  font-size: 10px;
  color: #777;
}
.info h3 {
  margin: 3px 0;
  color: #c1a57b;
  font-size: 12px;
}
.stock {
  color: #888;
  font-size: 10px;
}

/* 🧾 Panier */
.cart {
  background: #fff;
  border-radius: 6px;
  padding: 10px;
  box-shadow: 0 0 4px rgba(0,0,0,0.1);
  font-size: 12px;
}
.empty {
  opacity: 0.6;
  text-align: center;
  padding: 8px;
  font-size: 12px;
}
.cart-item {
  display: flex;
  justify-content: space-between;
  padding: 2px 0;
}
hr {
  border: 0;
  border-top: 1px solid #ddd;
  margin: 5px 0;
}

/* Boutons */
.btn {
  width: 100%;
  margin-top: 5px;
  background: #c1a57b;
  border: none;
  color: white;
  border-radius: 5px;
  padding: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: background 0.2s ease, transform 0.1s;
}
.btn:hover {
  background: #b28d63;
  transform: scale(1.02);
}
.btn.primary {
  background: #9c7b50;
}

/* ✅ Commandes client */
.pending-orders {
  margin-top: 20px;
  background: #fff7ed;
  border-left: 4px solid #c1a57b;
  padding: 10px 16px;
  border-radius: 8px;
}
.pending-card {
  border: 1px solid #e0d6c7;
  margin: 8px 0;
  padding: 8px;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
}
.pending-card h4 {
  margin: 0 0 6px;
  color: #5a4632;
}
.pending-card ul {
  list-style: none;
  padding: 0;
  margin: 0 0 8px;
}
.actions {
  display: flex;
  gap: 8px;
}
.btn.accept {
  background: #4caf50;
}
.btn.refuse {
  background: #e74c3c;
}

/* ✅ Confirmation */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}
.confirm-box {
  background: white;
  border-radius: 8px;
  padding: 15px;
  text-align: center;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
}
.confirm-box h3 {
  margin: 0 0 8px;
  color: #2e7d32;
  font-size: 13px;
}

/* 📱 Responsive */
@media (max-width: 768px) {
  .dashboard { grid-template-columns: 1fr; }
  .cart { margin-top: 10px; }
}
`]
})
export class DashboardComponent implements OnInit {
  api = 'http://localhost:5000/api';
  products: Product[] = [];
  cart: { id: number; name: string; price: number; qty: number }[] = [];
  pendingOrders: any[] = [];
  cafeId?: number;
  cafeName?: string;
  showConfirm = false;

  constructor(private http: HttpClient, private cafeService: CafeService) {}

  ngOnInit() {
    const cafe = this.cafeService.getCafe();
    if (cafe) {
      this.cafeId = cafe.id;
      this.cafeName = cafe.name;
      this.load();
      setInterval(() => this.loadPending(), 10000); // 🔁 rafraîchit les commandes toutes les 10s
    }
  }

  load() {
    this.http.get<Product[]>(`${this.api}/products?cafeId=${this.cafeId}`)
      .subscribe(d => this.products = d);
    this.loadPending();
  }

  loadPending() {
    if (!this.cafeId) return;
    this.http.get<any[]>(`${this.api}/orders/pending?cafeId=${this.cafeId}`)
      .subscribe(data => this.pendingOrders = data);
  }

  addToCart(p: Product) {
    if (p.stock <= 0) return alert('❌ Stock épuisé');
    const existing = this.cart.find(i => i.id === p.id);
    if (existing) existing.qty++;
    else this.cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
    p.stock--;
  }

  getTotal() {
    return this.cart.reduce((s, i) => s + i.price * i.qty, 0);
  }

  finalize() {
    if (!this.cafeId || this.cart.length === 0) return;

    const order = {
      cafeId: this.cafeId,
      items: this.cart.map(i => ({
        productId: i.id,
        quantity: i.qty,
        price: i.price
      }))
    };

    this.http.post(`${this.api}/orders`, order).subscribe({
      next: () => {
        this.showConfirm = true;
        this.cart = [];
        this.load();
      },
      error: err => console.error('Erreur création commande', err)
    });
  }

  approveOrder(id: number) {
    this.http.put(`${this.api}/orders/approve/${id}`, {}).subscribe(() => {
      alert('✅ Commande approuvée');
      this.loadPending();
    });
  }

  rejectOrder(id: number) {
    if (!confirm('Supprimer cette commande ?')) return;
    this.http.delete(`${this.api}/orders/${id}`).subscribe(() => {
      alert('❌ Commande supprimée');
      this.loadPending();
    });
  }

  closeConfirm() {
    this.showConfirm = false;
  }

  print() {
    const printContent = `
      <h2>${this.cafeName}</h2>
      <p>${new Date().toLocaleString()}</p>
      ${this.cart.map(i => `${i.name} - ${i.qty} × ${i.price.toFixed(3)} TND`).join('<br>')}
      <h3>Total : ${this.getTotal().toFixed(3)} TND</h3>
    `;
    const w = window.open('', '_blank', 'width=400,height=600');
    w!.document.write(printContent);
    w!.print();
  }
}
