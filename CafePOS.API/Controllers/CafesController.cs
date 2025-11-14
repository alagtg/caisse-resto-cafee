using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CafePOS.API.Data;
using CafePOS.API.Models;

namespace CafePOS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CafesController : ControllerBase
    {
        private readonly CafeDbContext _db;
        public CafesController(CafeDbContext db) => _db = db;

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Cafe>>> GetAll() => Ok(await _db.Cafes.ToListAsync());

        [HttpGet("{id}")]
        public async Task<ActionResult<Cafe>> Get(int id)
        {
            var cafe = await _db.Cafes.FindAsync(id);
            return cafe is null ? NotFound() : Ok(cafe);
        }

        [HttpPost]
        public async Task<ActionResult<Cafe>> Create(Cafe cafe)
        {
            _db.Cafes.Add(cafe);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = cafe.Id }, cafe);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Cafe cafe)
        {
            if (id != cafe.Id) return BadRequest();
            _db.Entry(cafe).State = EntityState.Modified;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var cafe = await _db.Cafes.FindAsync(id);
            if (cafe is null) return NotFound();
            _db.Remove(cafe);
            await _db.SaveChangesAsync();
            return NoContent();
        }
    }
}
