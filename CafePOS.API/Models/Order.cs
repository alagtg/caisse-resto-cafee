using System.Text.Json.Serialization;

namespace CafePOS.API.Models
{
    public class Order
    {
        public int Id { get; set; }
        public int CafeId { get; set; }

        [JsonIgnore]
        public Cafe? Cafe { get; set; }

        public DateTime Date { get; set; } = DateTime.Now;
        public decimal Total { get; set; }

        // ✅ Commandes client via QR
        public bool FromClient { get; set; } = false; // 🟢 indique si la commande vient du client
        public bool IsApproved { get; set; } = false; // 🟡 si elle est validée par l’admin

        public List<OrderItem> Items { get; set; } = new();
    }
}
