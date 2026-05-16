using System.Security.Claims;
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
[Authorize]
public class PagesController(AppDbContext db, FileService fileService) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<PageResponse>>> GetAll([FromQuery] int? classId)
    {
        var query = db.Pages
            .Include(p => p.User).ThenInclude(u => u.Class)
            .Include(p => p.MediaFiles)
            .AsQueryable();

        if (classId.HasValue)
            query = query.Where(p => p.User.ClassId == classId);

        var pages = await query.OrderBy(p => p.User.Name).ToListAsync();
        return pages.Select(MapToResponse).ToList();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<PageResponse>> GetById(int id)
    {
        var page = await db.Pages
            .Include(p => p.User).ThenInclude(u => u.Class)
            .Include(p => p.MediaFiles)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (page is null) return NotFound();
        return MapToResponse(page);
    }

    [HttpGet("my")]
    public async Task<ActionResult<List<PageResponse>>> GetMine()
    {
        var pages = await db.Pages
            .Include(p => p.User).ThenInclude(u => u.Class)
            .Include(p => p.MediaFiles)
            .Where(p => p.UserId == CurrentUserId)
            .OrderByDescending(p => p.UpdatedAt)
            .ToListAsync();
        return pages.Select(MapToResponse).ToList();
    }

    [HttpPost]
    public async Task<ActionResult<PageResponse>> Create(CreatePageRequest req)
    {
        var page = new Page
        {
            Title = req.Title,
            Content = req.Content,
            Layout = req.Layout,
            UserId = CurrentUserId
        };

        db.Pages.Add(page);
        await db.SaveChangesAsync();

        var full = await db.Pages
            .Include(p => p.User).ThenInclude(u => u.Class)
            .Include(p => p.MediaFiles)
            .FirstAsync(p => p.Id == page.Id);

        return CreatedAtAction(nameof(GetById), new { id = page.Id }, MapToResponse(full));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<PageResponse>> Update(int id, UpdatePageRequest req)
    {
        var page = await db.Pages
            .Include(p => p.User).ThenInclude(u => u.Class)
            .Include(p => p.MediaFiles)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (page is null) return NotFound();
        if (!IsAdmin && page.UserId != CurrentUserId) return Forbid();

        page.Title = req.Title;
        page.Content = req.Content;
        page.Layout = req.Layout;
        page.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return Ok(MapToResponse(page));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var page = await db.Pages.Include(p => p.MediaFiles).FirstOrDefaultAsync(p => p.Id == id);
        if (page is null) return NotFound();

        foreach (var media in page.MediaFiles)
            fileService.DeleteFile(media.FileName);

        db.Pages.Remove(page);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{id}/media")]
    public async Task<ActionResult<MediaFileResponse>> UploadMedia(int id, IFormFile file)
    {
        var page = await db.Pages.FindAsync(id);
        if (page is null) return NotFound();
        if (!IsAdmin && page.UserId != CurrentUserId) return Forbid();

        var allowedImageExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var allowedVideoExtensions = new[] { ".mp4", ".webm", ".ogg", ".mov" };
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedImageExtensions.Contains(ext) && !allowedVideoExtensions.Contains(ext))
            return BadRequest("Filformat ikke tilladt");

        if (!FileService.IsImageFile(file) && !FileService.IsVideoFile(file))
            return BadRequest("Kun billeder (JPEG, PNG, GIF, WebP) og videoer (MP4, WebM, OGG) er tilladt");

        if (file.Length > 500 * 1024 * 1024)
            return BadRequest("Filen er for stor (max 500 MB)");

        var (fileName, originalName) = await fileService.SaveFileAsync(file);
        var mediaType = FileService.IsImageFile(file) ? MediaType.Image : MediaType.Video;

        var media = new MediaFile
        {
            FileName = fileName,
            OriginalName = originalName,
            Type = mediaType,
            PageId = id
        };

        db.MediaFiles.Add(media);
        await db.SaveChangesAsync();

        var url = $"{Request.Scheme}://{Request.Host}/uploads/{fileName}";
        return Ok(new MediaFileResponse(media.Id, media.FileName, media.OriginalName, media.Type.ToString(), url));
    }

    [HttpDelete("{pageId}/media/{mediaId}")]
    public async Task<IActionResult> DeleteMedia(int pageId, int mediaId)
    {
        var media = await db.MediaFiles.Include(m => m.Page).FirstOrDefaultAsync(m => m.Id == mediaId && m.PageId == pageId);
        if (media is null) return NotFound();
        if (!IsAdmin && media.Page.UserId != CurrentUserId) return Forbid();

        fileService.DeleteFile(media.FileName);
        db.MediaFiles.Remove(media);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private PageResponse MapToResponse(Page p) => new(
        p.Id, p.Title, p.Content, p.Layout, p.UserId, p.User.Name,
        p.User.Class?.Name,
        p.CreatedAt, p.UpdatedAt,
        p.MediaFiles.Select(m => new MediaFileResponse(
            m.Id, m.FileName, m.OriginalName, m.Type.ToString(),
            $"{Request.Scheme}://{Request.Host}/uploads/{m.FileName}"
        )).ToList()
    );
}
