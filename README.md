# CaféPOS — Djerba Lounge (Full Stack Skeleton)

Ce pack contient :
- **CafePOS.API** (.NET 8 + EFCore + SQLite) — CRUD Produits & Cafés
- **CafePOS-UI** (Angular 18, standalone) — Dashboard, Produits, Paramètres Café
- **CafePOS-Electron** (option bureau) — charge l'app Angular locale
- **assets/logo-cafe-djerba-lounge.svg** — logo personnalisé

## Démarrage rapide

### 1) Backend
```bash
cd CafePOS.API
dotnet restore
dotnet tool install --global dotnet-ef
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run --urls=http://localhost:5000
```
Swagger: http://localhost:5000/swagger

### 2) Frontend
```bash
cd CafePOS-UI
npm i -g @angular/cli
npm i
npm start
```
App: http://localhost:4200

### 3) Electron (optionnel)
```bash
cd CafePOS-Electron
npm i
npm start
```

