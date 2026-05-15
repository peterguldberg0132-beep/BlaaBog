namespace BlaaBogAPI.Models;

public enum MediaType { Image, Video }

public class MediaFile
{
    public int Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string OriginalName { get; set; } = string.Empty;
    public MediaType Type { get; set; }
    public int PageId { get; set; }
    public Page Page { get; set; } = null!;
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}
