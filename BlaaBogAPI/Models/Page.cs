namespace BlaaBogAPI.Models;

public class Page
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string Layout { get; set; } = "{}";
    public ICollection<MediaFile> MediaFiles { get; set; } = new List<MediaFile>();
}
