using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Middleware;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class GalleryController(IGalleryService gallery) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? tournamentId) =>
        Ok(ApiResponse<List<GalleryPhotoResponse>>.Ok(await gallery.GetAllAsync(tournamentId)));

    [HttpGet("{id:int}/file")]
    public async Task<IActionResult> GetFile(int id)
    {
        var file = await gallery.GetFileAsync(id);
        if (file == null) return NotFound(ApiResponse<string>.Fail("Photo not found."));
        Response.Headers.CacheControl = "private, max-age=86400";
        return File(file.Data, file.ContentType);
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Coach,Manager")]
    [RequestSizeLimit(64 * 1024 * 1024)]
    public async Task<IActionResult> Upload([FromForm] UploadGalleryRequest request)
    {
        var (saved, error) = await gallery.UploadAsync(request, User.GetUserId());
        return error != null
            ? BadRequest(ApiResponse<string>.Fail(error))
            : Ok(ApiResponse<List<GalleryPhotoResponse>>.Ok(saved, $"{saved.Count} photo(s) uploaded."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin,Coach,Manager")]
    public async Task<IActionResult> Delete(int id) =>
        await gallery.DeleteAsync(id)
            ? Ok(ApiResponse<string>.Ok("ok", "Photo deleted."))
            : NotFound(ApiResponse<string>.Fail("Photo not found."));
}

/// <summary>Public (no login) read-only view of the club gallery for the website.</summary>
[ApiController]
[Route("api/public/gallery")]
[AllowAnonymous]
public class PublicGalleryController(IGalleryService gallery) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] int? tournamentId)
    {
        var all = await gallery.GetAllAsync(tournamentId);
        // never expose who uploaded
        var items = all.Select(p => new { p.Id, p.Caption, p.TournamentId, p.TournamentName, p.UploadedAt }).ToList();
        Response.Headers.CacheControl = "public, max-age=60";
        return Ok(ApiResponse<object>.Ok(items));
    }

    [HttpGet("{id:int}/file")]
    public async Task<IActionResult> File(int id)
    {
        var file = await gallery.GetFileAsync(id);
        if (file == null) return NotFound();
        Response.Headers.CacheControl = "public, max-age=604800, immutable";
        return base.File(file.Data, file.ContentType);
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DocumentsController(IDocumentService documents) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(ApiResponse<List<DocumentResponse>>.Ok(await documents.GetAllAsync()));

    [HttpGet("{id:int}/file")]
    public async Task<IActionResult> Download(int id)
    {
        var file = await documents.GetFileAsync(id);
        if (file == null) return NotFound(ApiResponse<string>.Fail("Document not found."));
        return File(file.Data, file.ContentType, file.FileName);
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Coach,Manager")]
    [RequestSizeLimit(16 * 1024 * 1024)]
    public async Task<IActionResult> Upload([FromForm] UploadDocumentRequest request)
    {
        var (saved, error) = await documents.UploadAsync(request, User.GetUserId());
        return error != null
            ? BadRequest(ApiResponse<string>.Fail(error))
            : Ok(ApiResponse<DocumentResponse>.Ok(saved!, "Document uploaded."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin,Coach,Manager")]
    public async Task<IActionResult> Delete(int id) =>
        await documents.DeleteAsync(id)
            ? Ok(ApiResponse<string>.Ok("ok", "Document deleted."))
            : NotFound(ApiResponse<string>.Fail("Document not found."));
}
