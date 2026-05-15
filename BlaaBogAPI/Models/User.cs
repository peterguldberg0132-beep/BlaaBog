namespace BlaaBogAPI.Models;

public enum UserRole { Student, Admin }

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Student;
    public int? ClassId { get; set; }
    public Class? Class { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Page> Pages { get; set; } = new List<Page>();
}
