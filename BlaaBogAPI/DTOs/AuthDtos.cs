namespace BlaaBogAPI.DTOs;

public record LoginRequest(string Email, string Password);

public record AuthResponse(string Token, int UserId, string Name, string Role);

public record CreateUserRequest(string Name, string Email, string Password, int? ClassId, string Role = "Student");

public record UpdateUserRequest(string Name, string Email, int? ClassId);
