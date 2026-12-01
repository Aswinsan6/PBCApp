using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public record StoredFile(byte[] Data, string ContentType, string FileName);

public interface IGalleryService
{
    Task<List<GalleryPhotoResponse>> GetAllAsync(int? tournamentId);
    Task<StoredFile?> GetFileAsync(int id);
    Task<(List<GalleryPhotoResponse> Saved, string? Error)> UploadAsync(UploadGalleryRequest request, string userId);
    Task<bool> DeleteAsync(int id);
}

public interface IDocumentService
{
    Task<List<DocumentResponse>> GetAllAsync();
    Task<StoredFile?> GetFileAsync(int id);
    Task<(DocumentResponse? Saved, string? Error)> UploadAsync(UploadDocumentRequest request, string userId);
    Task<bool> DeleteAsync(int id);
}

public class GalleryService(ApplicationDbContext db) : IGalleryService
{
    private const long MaxBytes = 8 * 1024 * 1024;

    public Task<List<GalleryPhotoResponse>> GetAllAsync(int? tournamentId) =>
        db.GalleryPhotos
            .Where(p => tournamentId == null || p.TournamentId == tournamentId)
            .OrderByDescending(p => p.UploadedAt)
            .Select(p => new GalleryPhotoResponse
            {
                Id = p.Id,
                Caption = p.Caption,
                FileName = p.FileName,
                ContentType = p.ContentType,
                SizeBytes = p.SizeBytes,
                TournamentId = p.TournamentId,
                TournamentName = p.Tournament != null ? p.Tournament.Name : null,
                UploadedByName = p.UploadedBy != null ? p.UploadedBy.FullName : null,
                UploadedAt = p.UploadedAt
            })
            .ToListAsync();

    public async Task<StoredFile?> GetFileAsync(int id) =>
        await db.GalleryPhotos
            .Where(p => p.Id == id)
            .Select(p => new StoredFile(p.Data, p.ContentType, p.FileName))
            .FirstOrDefaultAsync();

    public async Task<(List<GalleryPhotoResponse> Saved, string? Error)> UploadAsync(UploadGalleryRequest request, string userId)
    {
        var files = request.Files.Where(f => f.Length > 0).ToList();
        if (files.Count == 0) return ([], "No files uploaded.");

        foreach (var f in files)
        {
            if (!f.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
                return ([], $"'{f.FileName}' is not an image.");
            if (f.Length > MaxBytes)
                return ([], $"'{f.FileName}' is larger than 8 MB.");
        }

        var uploaderId = string.IsNullOrEmpty(userId) ? null : userId;
        var entities = new List<GalleryPhoto>();
        foreach (var f in files)
        {
            using var ms = new MemoryStream();
            await f.CopyToAsync(ms);
            entities.Add(new GalleryPhoto
            {
                Caption = string.IsNullOrWhiteSpace(request.Caption) ? null : request.Caption.Trim(),
                FileName = Path.GetFileName(f.FileName),
                ContentType = f.ContentType,
                SizeBytes = f.Length,
                Data = ms.ToArray(),
                TournamentId = request.TournamentId,
                UploadedByUserId = uploaderId,
                UploadedAt = DateTime.UtcNow
            });
        }

        db.GalleryPhotos.AddRange(entities);
        await db.SaveChangesAsync();

        var ids = entities.Select(e => e.Id).ToList();
        var saved = (await GetAllAsync(null)).Where(p => ids.Contains(p.Id)).ToList();
        return (saved, null);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var photo = await db.GalleryPhotos.FindAsync(id);
        if (photo == null) return false;
        db.GalleryPhotos.Remove(photo);
        await db.SaveChangesAsync();
        return true;
    }
}

public class DocumentService(ApplicationDbContext db) : IDocumentService
{
    private const long MaxBytes = 10 * 1024 * 1024;

    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".csv", ".jpg", ".jpeg", ".png"
    };

    public Task<List<DocumentResponse>> GetAllAsync() =>
        db.DocumentFiles
            .OrderByDescending(d => d.UploadedAt)
            .Select(d => new DocumentResponse
            {
                Id = d.Id,
                Title = d.Title,
                Category = d.Category,
                Description = d.Description,
                FileName = d.FileName,
                ContentType = d.ContentType,
                SizeBytes = d.SizeBytes,
                UploadedByName = d.UploadedBy != null ? d.UploadedBy.FullName : null,
                UploadedAt = d.UploadedAt
            })
            .ToListAsync();

    public async Task<StoredFile?> GetFileAsync(int id) =>
        await db.DocumentFiles
            .Where(d => d.Id == id)
            .Select(d => new StoredFile(d.Data, d.ContentType, d.FileName))
            .FirstOrDefaultAsync();

    public async Task<(DocumentResponse? Saved, string? Error)> UploadAsync(UploadDocumentRequest request, string userId)
    {
        var file = request.File;
        if (file == null || file.Length == 0) return (null, "No file uploaded.");
        if (file.Length > MaxBytes) return (null, "File is larger than 10 MB.");

        var fileName = Path.GetFileName(file.FileName);
        if (!AllowedExtensions.Contains(Path.GetExtension(fileName)))
            return (null, "This file type is not allowed. Use PDF, Word, Excel, PowerPoint, text, CSV or an image.");

        using var ms = new MemoryStream();
        await file.CopyToAsync(ms);

        var title = string.IsNullOrWhiteSpace(request.Title) ? Path.GetFileNameWithoutExtension(fileName) : request.Title.Trim();
        var entity = new DocumentFile
        {
            Title = title.Length > 200 ? title[..200] : title,
            Category = string.IsNullOrWhiteSpace(request.Category) ? "General" : request.Category.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            FileName = fileName,
            ContentType = string.IsNullOrWhiteSpace(file.ContentType) ? "application/octet-stream" : file.ContentType,
            SizeBytes = file.Length,
            Data = ms.ToArray(),
            UploadedByUserId = string.IsNullOrEmpty(userId) ? null : userId,
            UploadedAt = DateTime.UtcNow
        };

        db.DocumentFiles.Add(entity);
        await db.SaveChangesAsync();

        var saved = (await GetAllAsync()).First(d => d.Id == entity.Id);
        return (saved, null);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var doc = await db.DocumentFiles.FindAsync(id);
        if (doc == null) return false;
        db.DocumentFiles.Remove(doc);
        await db.SaveChangesAsync();
        return true;
    }
}
