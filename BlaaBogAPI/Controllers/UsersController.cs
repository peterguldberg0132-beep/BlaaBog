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
public class UsersController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<UserResponse>>> GetAll()
    {
        return await db.Users
            .Include(u => u.Class)
            .Select(u => new UserResponse(
                u.Id, u.Name, u.Email, u.Role.ToString(),
                u.ClassId, u.Class != null ? u.Class.Name : null, u.CreatedAt))
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<UserResponse>> GetById(int id)
    {
        var user = await db.Users.Include(u => u.Class).FirstOrDefaultAsync(u => u.Id == id);
        if (user is null) return NotFound();
        return new UserResponse(user.Id, user.Name, user.Email, user.Role.ToString(),
            user.ClassId, user.Class?.Name, user.CreatedAt);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserResponse>> Create(CreateUserRequest req)
    {
        if (await db.Users.AnyAsync(u => u.Email == req.Email))
            return Conflict("Email er allerede i brug");

        if (!Enum.TryParse<UserRole>(req.Role, true, out var role))
            role = UserRole.Student;

        var user = new User
        {
            Name = req.Name,
            Email = req.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Role = role,
            ClassId = req.ClassId
        };

        db.Users.Add(user);
        await db.SaveChangesAsync();

        var cls = req.ClassId.HasValue ? await db.Classes.FindAsync(req.ClassId.Value) : null;
        return CreatedAtAction(nameof(GetById), new { id = user.Id },
            new UserResponse(user.Id, user.Name, user.Email, user.Role.ToString(),
                user.ClassId, cls?.Name, user.CreatedAt));
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> Update(int id, UpdateUserRequest req)
    {
        var currentUserId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var isAdmin = User.IsInRole("Admin");

        if (!isAdmin && currentUserId != id)
            return Forbid();

        var user = await db.Users.FindAsync(id);
        if (user is null) return NotFound();

        if (await db.Users.AnyAsync(u => u.Email == req.Email && u.Id != id))
            return Conflict("Email er allerede i brug");

        user.Name = req.Name;
        user.Email = req.Email;
        if (isAdmin) user.ClassId = req.ClassId;

        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var user = await db.Users.FindAsync(id);
        if (user is null) return NotFound();
        db.Users.Remove(user);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{id}/change-password")]
    public async Task<IActionResult> ChangePassword(int id, [FromBody] ChangePasswordRequest req)
    {
        var currentUserId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (currentUserId != id && !User.IsInRole("Admin"))
            return Forbid();

        var user = await db.Users.FindAsync(id);
        if (user is null) return NotFound();

        if (!User.IsInRole("Admin") && !BCrypt.Net.BCrypt.Verify(req.OldPassword, user.PasswordHash))
            return BadRequest("Forkert nuværende adgangskode");

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword);
        await db.SaveChangesAsync();
        return NoContent();
    }
}

public record ChangePasswordRequest(string OldPassword, string NewPassword);
