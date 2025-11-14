using CafePOS.API.Data;
using CafePOS.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CafePOS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly CafeDbContext _context;

        public OrdersController(CafeDbContext context)
        {
            _context = context;
        }

        // 📄 GET: api/orders?cafeId=1
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Order>>> GetOrders(int? cafeId = null)
        {
            try
            {
                var query = _context.Orders
                    .Include(o => o.Items)
                    .ThenInclude(i => i.Product)
                    .AsQueryable();

                if (cafeId.HasValue)
                    query = query.Where(o => o.CafeId == cafeId);

                var result = await query.OrderByDescending(o => o.Date).ToListAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                Console.WriteLine("🔥 ERREUR GetOrders:");
                Console.WriteLine(ex.Message);
                if (ex.InnerException != null)
                    Console.WriteLine("💥 Détail interne : " + ex.InnerException.Message);
                return StatusCode(500, ex.Message);
            }
        }


        // 📄 GET: api/orders/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<Order>> GetOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound();

            return order;
        }
        // 🕒 GET: api/orders/pending?cafeId=1
        [HttpGet("pending")]
        public async Task<IActionResult> GetPendingOrders(int cafeId)
        {
            var orders = await _context.Orders
                .Include(o => o.Items)
                .ThenInclude(i => i.Product)
                .Where(o => o.CafeId == cafeId && o.FromClient && !o.IsApproved)
                .OrderByDescending(o => o.Date)
                .ToListAsync();

            return Ok(orders);
        }
        // ✅ PUT: api/orders/approve/5
        [HttpPut("approve/{id}")]
        public async Task<IActionResult> ApproveOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound();

            order.IsApproved = true;

            // ✅ Met à jour le stock à l’approbation
            foreach (var item in order.Items)
            {
                var product = await _context.Products.FindAsync(item.ProductId);
                if (product != null)
                {
                    product.Stock -= item.Quantity;
                    if (product.Stock < 0) product.Stock = 0;
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Commande approuvée ✅" });
        }

        // 🧾 POST: api/orders
        [HttpPost]
        public async Task<ActionResult<Order>> CreateOrder(Order order)
        {
            // ✅ Vérifie que le café existe
            var cafe = await _context.Cafes.FindAsync(order.CafeId);
            if (cafe == null)
                return BadRequest("Café non trouvé");

            // ✅ Calcule le total
            order.Total = order.Items.Sum(i => i.Price * i.Quantity);
            order.Date = DateTime.Now;

            // ✅ Si la commande vient du client, on la garde "en attente"
            if (order.FromClient)
                order.IsApproved = false;

            _context.Orders.Add(order);

            // ✅ Si la commande vient du dashboard → on met à jour les stocks
            if (!order.FromClient)
            {
                foreach (var item in order.Items)
                {
                    var product = await _context.Products.FindAsync(item.ProductId);
                    if (product != null)
                    {
                        product.Stock -= item.Quantity;
                        if (product.Stock < 0) product.Stock = 0;
                    }
                }
            }

            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, order);
        }

        // ❌ DELETE: api/orders/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound();

            _context.OrderItems.RemoveRange(order.Items);
            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // 📊 GET: api/orders/stats?cafeId=1
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats(int cafeId)
        {
            var today = DateTime.Today;
            var weekStart = today.AddDays(-7);
            var monthStart = new DateTime(today.Year, today.Month, 1);
            var yearStart = new DateTime(today.Year, 1, 1);

            var orders = await _context.Orders
                .Where(o => o.CafeId == cafeId)
                .ToListAsync();

            var stats = new
            {
                today = orders.Where(o => o.Date.Date == today).Sum(o => o.Total),
                week = orders.Where(o => o.Date.Date >= weekStart).Sum(o => o.Total),
                month = orders.Where(o => o.Date.Date >= monthStart).Sum(o => o.Total),
                year = orders.Where(o => o.Date.Date >= yearStart).Sum(o => o.Total)
            };

            return Ok(stats);
        }

    }
}
