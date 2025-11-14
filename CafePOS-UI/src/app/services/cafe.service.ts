import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CafeService {
  private storageKey = 'activeCafe';
  private cafeSubject = new BehaviorSubject<any>(this.loadInitialCafe());
  cafe$ = this.cafeSubject.asObservable();

  private loadInitialCafe() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : null;
  }

  setCafe(cafe: any) {
    localStorage.setItem(this.storageKey, JSON.stringify(cafe));
    this.cafeSubject.next(cafe); // 🔄 notifie tout le monde
  }

  getCafe() {
    return this.cafeSubject.value;
  }

  clearCafe() {
    localStorage.removeItem(this.storageKey);
    this.cafeSubject.next(null);
  }
}
