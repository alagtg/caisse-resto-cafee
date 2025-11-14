using System.Text.Json.Serialization;

namespace CafePOS.API.Models
{
    public class Product
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public string Category { get; set; } = "";
        public decimal Price { get; set; }
        public int Stock { get; set; }
        public string? ImageUrl { get; set; }

        public int CafeId { get; set; }

        [JsonIgnore] // 🚫 empêche boucle
        public Cafe? Cafe { get; set; }

        [JsonIgnore] // 🚫 empêche boucle
        public List<OrderItem>? OrderItems { get; set; }
    }
}
