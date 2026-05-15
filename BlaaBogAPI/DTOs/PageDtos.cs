namespace BlaaBogAPI.DTOs;

public record CreatePageRequest(string Title, string Content, string Layout = "{}");

public record UpdatePageRequest(string Title, string Content, string Layout = "{}");

public record PageResponse(
    int Id,
    string Title,
    string Content,
    string Layout,
    int UserId,
    string UserName,
    string? ClassName,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<MediaFileResponse> MediaFiles
);

public record MediaFileResponse(int Id, string FileName, string OriginalName, string Type, string Url);
