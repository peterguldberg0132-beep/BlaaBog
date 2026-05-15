using System.Security.Claims;
using BlaaBogAPI.Data;
using BlaaBogAPI.DTOs;
using BlaaBogAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BlaaBogAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ClassesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<ClassResponse>>> GetAll()
    {
        return await db.Classes
            .Include(c => c.Users)
            .Select(c => new ClassResponse(c.Id, c.Name, c.Year, c.Users.Count))
            .ToListAsync();
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ClassResponse>> Create(CreateClassRequest req)
    {
        var cls = new Class { Name = req.Name, Year = req.Year };
        db.Classes.Add(cls);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetAll), new ClassResponse(cls.Id, cls.Name, cls.Year, 0));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var cls = await db.Classes.FindAsync(id);
        if (cls is null) return NotFound();
        db.Classes.Remove(cls);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
