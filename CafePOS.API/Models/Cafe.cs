using System.Text.Json.Serialization;

namespace CafePOS.API.Models
{
    public class Cafe
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public string? LogoUrl { get; set; }
        public string? Address { get; set; }
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public string? Description { get; set; }
        public string? Website { get; set; }

        [JsonIgnore] // 🚫 empêche la boucle
        public List<Product>? Products { get; set; }

        [JsonIgnore] // 🚫 empêche la boucle
        public List<Order>? Orders { get; set; }
    }
}
