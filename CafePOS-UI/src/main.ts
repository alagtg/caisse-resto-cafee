import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Routes, withHashLocation } from '@angular/router';
import { AppComponent } from './app/app.component';
import 'zone.js';

const routes: Routes = [
  { path: 'Dashboard', loadComponent: () => import('./app/pages/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'products', loadComponent: () => import('./app/pages/products.component').then(m => m.ProductsComponent) },
  { path: 'cafe', loadComponent: () => import('./app/pages/cafe-settings.component').then(m => m.CafeSettingsComponent) },
  { path: 'orders', loadComponent: () => import('./app/pages/orders.component').then(m => m.OrdersComponent) },
{ path: 'menu/:cafeId', loadComponent: () => import('./app/pages/menu.component').then(m => m.MenuComponent) },

];

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),
    provideRouter(routes, withHashLocation()) // ✅ très important
  ]
}).catch(err => console.error(err));
