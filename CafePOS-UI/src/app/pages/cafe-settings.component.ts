import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CafeService } from '../services/cafe.service'; // ✅ service qui mémorise le café actif

type Cafe = {
  id?: number;
  name: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  email?: string;
  description?: string;
  website?: string;
};

@Component({
  standalone: true,
  selector: 'app-cafe-settings',
  imports: [CommonModule, FormsModule],
  template: `
  <div class="card" style="text-align:center">
    <h2>☕ Paramètres du Café</h2>

    <!-- Aperçu du logo -->
    <div *ngIf="form.logoUrl" style="margin:10px 0">
      <img [src]="form.logoUrl" alt="logo café"
           style="width:100px;height:100px;border-radius:50%;object-fit:cover;border:2px solid #ccc;">
    </div>

    <!-- Formulaire -->
    <form (ngSubmit)="save()">
      <input class="input" name="name" [(ngModel)]="form.name" placeholder="Nom du café" required>
      <input class="input" name="logoUrl" [(ngModel)]="form.logoUrl" placeholder="URL du logo (ou laisser vide)">
      <input class="input" name="address" [(ngModel)]="form.address" placeholder="Adresse">
      <input class="input" name="phone" [(ngModel)]="form.phone" placeholder="Téléphone">
      <input class="input" name="email" [(ngModel)]="form.email" placeholder="Email">
      <input class="input" name="website" [(ngModel)]="form.website" placeholder="Site web">
      <textarea class="input" name="description" [(ngModel)]="form.description" placeholder="Slogan / Description"></textarea>

      <div style="display:flex;justify-content:center;gap:10px;margin-top:10px">
        <button class="btn" type="submit">{{ form.id ? '💾 Mettre à jour' : '➕ Créer un café' }}</button>
        <button class="btn" type="button" (click)="newCafe()" style="background:#ccc">🆕 Nouveau café</button>
      </div>
    </form>

 <!--   <p style="margin-top:10px;color:#666">
      Astuce : utilisez <code>assets/logo.svg</code> pour le logo intégré.
    </p> -->

    <!-- Liste déroulante -->
    <div *ngIf="cafes.length > 0" style="margin-top:20px;text-align:left">
      <h3>Changer de Café :</h3>
      <select class="input" (change)="selectCafe($event)">
        <option *ngFor="let c of cafes" [value]="c.id" [selected]="c.id === form.id">
          {{ c.name }}
        </option>
      </select>
    </div>
    <!-- 🖼️ QR Code du menu client -->
<!-- 🖼️ QR Code unique du menu client -->
<div *ngIf="form.id" style="margin-top:25px; text-align:center">
  <h3>📱 QR Code du menu client</h3>
  <img 
    [src]="getQrCodeUrl()"
    alt="QR Menu"
    style="border:4px solid #c1a57b; border-radius:12px; padding:4px; background:#fff;"
  >
  <p style="margin-top:8px; color:#555">
    Scannez pour accéder au menu de <b>{{ form.name }}</b> 📲
  </p>
</div>


  </div>
  `
})
export class CafeSettingsComponent implements OnInit {
  api = 'http://localhost:5000/api/cafes';
  cafes: Cafe[] = [];
  form: Cafe = { name: '', logoUrl: '' };

  constructor(private http: HttpClient, private cafeService: CafeService) {} // ✅ injection du service

  ngOnInit() {
    this.loadCafes();
  }
getQrCodeUrl() {
  const baseUrl = window.location.origin; // ✅ détecte automatiquement localhost ou hébergement
  const qrData = `${baseUrl}/#/menu/${this.form.id}`; // ✅ lien unique vers le menu du café
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrData)}`;
}

  loadCafes() {
    this.http.get<Cafe[]>(this.api).subscribe(list => {
      this.cafes = list;
      // ✅ Si un café est déjà choisi, on le recharge automatiquement
      const savedCafe = this.cafeService.getCafe();
      if (savedCafe) {
        const found = list.find(c => c.id === savedCafe.id);
        if (found) this.form = { ...found };
      } else if (list.length && !this.form.id) {
        this.form = { ...list[0] };
        this.cafeService.setCafe(this.form); // ✅ définit le premier café par défaut
      }
    });
  }

  newCafe() {
    this.form = { name: '', logoUrl: '' };
  }

  selectCafe(event: any) {
    const id = +event.target.value;
    const selected = this.cafes.find(c => c.id === id);
    if (selected) {
      this.form = { ...selected };
      this.cafeService.setCafe(selected); // ✅ mémorise le café choisi globalement
    }
  }

  save() {
    if (!this.form.name.trim()) {
      alert('⚠️ Le nom du café est obligatoire.');
      return;
    }

    if (this.form.id) {
      // Modification
      this.http.put(`${this.api}/${this.form.id}`, this.form).subscribe(() => {
        alert('✅ Café mis à jour avec succès');
        this.cafeService.setCafe(this.form);
        this.loadCafes();
      });
    } else {
      // Création
      this.http.post<Cafe>(this.api, this.form).subscribe((created) => {
        alert('✅ Nouveau café ajouté');
        this.cafeService.setCafe(created);
        this.loadCafes();
      });
    }
  }
}
