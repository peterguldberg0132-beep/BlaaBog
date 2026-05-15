namespace BlaaBogAPI.DTOs;

public record CreatePageRequest(string Title, string Content);

public record UpdatePageRequest(string Title, string Content);

public record PageResponse(
    int Id,
    string Title,
    string Content,
    int UserId,
    string UserName,
    string? ClassName,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<MediaFileResponse> MediaFiles
);

public record MediaFileResponse(int Id, string FileName, string OriginalName, string Type, string Url);
