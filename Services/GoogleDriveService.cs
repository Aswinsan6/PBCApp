using Google.Apis.Auth.OAuth2;
using Google.Apis.Drive.v3;
using Google.Apis.Services;
using PBCApp.Data;
using PBCApp.Models;

namespace PBCApp.Services;

public class GoogleDriveService(
    IConfiguration configuration,
    ApplicationDbContext db,
    ILogger<GoogleDriveService> logger) : IGoogleDriveService
{
    private DriveService? _driveService;

    private DriveService? GetDriveService()
    {
        if (_driveService != null) return _driveService;

        var credentialsPath = configuration["GoogleDrive:CredentialsPath"];
        if (string.IsNullOrEmpty(credentialsPath) || !File.Exists(credentialsPath))
        {
            logger.LogWarning("Google Drive credentials not configured. Skipping Drive upload.");
            return null;
        }

        try
        {
            var credential = GoogleCredential
                .FromFile(credentialsPath)
                .CreateScoped(DriveService.Scope.DriveFile);

            _driveService = new DriveService(new BaseClientService.Initializer
            {
                HttpClientInitializer = credential,
                ApplicationName = "PBC Management System"
            });
            return _driveService;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to initialize Google Drive service.");
            return null;
        }
    }

    public async Task<string?> UploadFileAsync(string localPath, string fileName, string mimeType, string folderName)
    {
        var service = GetDriveService();
        if (service == null) return null;

        try
        {
            var rootFolderId = await GetOrCreateFolderAsync(service, "Pollachi Basketball Club", null);
            var subFolderId = await GetOrCreateFolderAsync(service, folderName, rootFolderId);

            var fileMetadata = new Google.Apis.Drive.v3.Data.File
            {
                Name = fileName,
                Parents = [subFolderId]
            };

            await using var stream = File.OpenRead(localPath);
            var request = service.Files.Create(fileMetadata, stream, mimeType);
            request.Fields = "id";
            var result = await request.UploadAsync();

            if (result.Status == Google.Apis.Upload.UploadStatus.Completed)
            {
                var fileId = request.ResponseBody?.Id;
                db.DriveBackups.Add(new DriveBackup
                {
                    LocalPath = localPath,
                    DriveFileId = fileId ?? string.Empty,
                    DriveFileName = fileName,
                    IsSuccess = true
                });
                await db.SaveChangesAsync();
                return fileId;
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to upload {FileName} to Google Drive.", fileName);
            db.DriveBackups.Add(new DriveBackup
            {
                LocalPath = localPath,
                DriveFileId = string.Empty,
                DriveFileName = fileName,
                IsSuccess = false,
                ErrorMessage = ex.Message
            });
            await db.SaveChangesAsync();
        }
        return null;
    }

    public async Task<bool> DeleteFileAsync(string driveFileId)
    {
        var service = GetDriveService();
        if (service == null) return false;

        try
        {
            await service.Files.Delete(driveFileId).ExecuteAsync();
            return true;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to delete Drive file {FileId}.", driveFileId);
            return false;
        }
    }

    public async Task<string?> GetFileUrlAsync(string driveFileId)
    {
        var service = GetDriveService();
        if (service == null) return null;

        try
        {
            var req = service.Files.Get(driveFileId);
            req.Fields = "webViewLink";
            var file = await req.ExecuteAsync();
            return file.WebViewLink;
        }
        catch { return null; }
    }

    private static async Task<string> GetOrCreateFolderAsync(DriveService service, string name, string? parentId)
    {
        var query = $"mimeType='application/vnd.google-apps.folder' and name='{name}' and trashed=false";
        if (parentId != null) query += $" and '{parentId}' in parents";

        var listReq = service.Files.List();
        listReq.Q = query;
        listReq.Fields = "files(id,name)";
        var result = await listReq.ExecuteAsync();

        if (result.Files.Count > 0) return result.Files[0].Id;

        var folderMeta = new Google.Apis.Drive.v3.Data.File
        {
            Name = name,
            MimeType = "application/vnd.google-apps.folder",
            Parents = parentId != null ? [parentId] : null
        };
        var createReq = service.Files.Create(folderMeta);
        createReq.Fields = "id";
        var folder = await createReq.ExecuteAsync();
        return folder.Id;
    }
}
