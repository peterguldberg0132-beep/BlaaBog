namespace BlaaBogAPI.DTOs;

public record CreateClassRequest(string Name, int Year);

public record ClassResponse(int Id, string Name, int Year, int StudentCount);

public record UserResponse(int Id, string Name, string Email, string Role, int? ClassId, string? ClassName, DateTime CreatedAt);
