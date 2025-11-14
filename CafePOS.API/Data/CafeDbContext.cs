using Microsoft.EntityFrameworkCore;
using CafePOS.API.Models;

namespace CafePOS.API.Data
{
    public class CafeDbContext : DbContext
    {
        public CafeDbContext(DbContextOptions<CafeDbContext> options) : base(options) { }

        public DbSet<Cafe> Cafes => Set<Cafe>();
        public DbSet<Product> Products => Set<Product>();
        public DbSet<Order> Orders => Set<Order>();
        public DbSet<OrderItem> OrderItems => Set<OrderItem>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ✅ Relation Café → Produits
            modelBuilder.Entity<Cafe>()
                .HasMany(c => c.Products)
                .WithOne(p => p.Cafe)
                .HasForeignKey(p => p.CafeId)
                .OnDelete(DeleteBehavior.Cascade);

            // ✅ Relation Commande → Articles
            modelBuilder.Entity<Order>()
                .HasMany(o => o.Items)
                .WithOne(i => i.Order)
                .HasForeignKey(i => i.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            // ✅ Relation Produit → ArticlesCommandés
            modelBuilder.Entity<OrderItem>()
                .HasOne(i => i.Product)
                .WithMany(p => p.OrderItems)
                .HasForeignKey(i => i.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
