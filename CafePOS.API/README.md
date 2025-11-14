# CafePOS.API (.NET 8, SQLite)

## Setup rapide
```bash
cd CafePOS.API
dotnet restore
dotnet tool install --global dotnet-ef
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run
```
L'API démarre (Swagger actif) et la DB `cafe.db` est créée.

## Endpoints utiles
- GET /api/cafes
- POST /api/cafes
- PUT /api/cafes/{id}
- DELETE /api/cafes/{id}

- GET /api/products?cafeId=1
- POST /api/products
- PUT /api/products/{id}
- DELETE /api/products/{id}
