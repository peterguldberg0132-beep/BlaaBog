using BlaaBogAPI.Data;
using BlaaBogAPI.DTOs;
using BlaaBogAPI.Models;
using BlaaBogAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BlaaBogAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AppDbContext db, TokenService tokenService) : ControllerBase
{
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest req)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == req.Email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return Unauthorized("Forkert email eller adgangskode");

        var token = tokenService.GenerateToken(user);
        return Ok(new AuthResponse(token, user.Id, user.Name, user.Role.ToString()));
    }
}
