namespace BlaaBogAPI.Services;

public class FileService(IWebHostEnvironment env)
{
    private readonly string _uploadPath = Path.Combine(env.ContentRootPath, "Uploads");

    public async Task<(string fileName, string originalName)> SaveFileAsync(IFormFile file)
    {
        Directory.CreateDirectory(_uploadPath);
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        var fileName = $"{Guid.NewGuid()}{ext}";
        var filePath = Path.Combine(_uploadPath, fileName);

        await using var stream = new FileStream(filePath, FileMode.Create);
        await file.CopyToAsync(stream);

        return (fileName, file.FileName);
    }

    public void DeleteFile(string fileName)
    {
        var filePath = Path.Combine(_uploadPath, fileName);
        if (File.Exists(filePath))
            File.Delete(filePath);
    }

    public static bool IsImageFile(IFormFile file)
    {
        var imageTypes = new[] { "image/jpeg", "image/png", "image/gif", "image/webp" };
        var contentType = file.ContentType?.ToLowerInvariant();
        return contentType is not null && imageTypes.Contains(contentType);
    }

    public static bool IsVideoFile(IFormFile file)
    {
        var videoTypes = new[] { "video/mp4", "video/webm", "video/ogg", "video/quicktime" };
        var contentType = file.ContentType?.ToLowerInvariant();
        return contentType is not null && videoTypes.Contains(contentType);
    }
}
