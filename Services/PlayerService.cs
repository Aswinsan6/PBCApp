using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class PlayerService(
    ApplicationDbContext db,
    IWebHostEnvironment env,
    IGoogleDriveService driveService) : IPlayerService
{
    public async Task<List<PlayerListResponse>> GetAllAsync() =>
        await db.Players
            .OrderBy(p => p.JerseyNumber)
            .Select(p => new PlayerListResponse
            {
                Id = p.Id,
                FullName = p.FullName,
                JerseyNumber = p.JerseyNumber,
                Position = p.Position.ToString(),
                Status = p.Status.ToString(),
                PhotoUrl = p.PhotoPath != null ? $"/uploads/players/{p.Id}/{p.PhotoPath}" : null,
                Age = DateTime.Today.Year - p.DateOfBirth.Year -
                      (DateTime.Today.DayOfYear < p.DateOfBirth.DayOfYear ? 1 : 0)
            }).ToListAsync();

    public async Task<PlayerResponse?> GetByIdAsync(int id)
    {
        var p = await db.Players
            .Include(p => p.Statistics)
            .FirstOrDefaultAsync(p => p.Id == id);
        return p == null ? null : MapToResponse(p);
    }

    public async Task<PlayerResponse> CreateAsync(CreatePlayerRequest request)
    {
        var player = new Player
        {
            FullName = request.FullName,
            JerseyNumber = request.JerseyNumber,
            DateOfBirth = DateTime.SpecifyKind(request.DateOfBirth, DateTimeKind.Utc),
            Height = request.Height,
            Weight = request.Weight,
            Position = request.Position,
            BloodGroup = request.BloodGroup,
            Mobile = request.Mobile,
            ParentContact = request.ParentContact,
            EmergencyContact = request.EmergencyContact,
            Address = request.Address,
            JoiningDate = DateTime.SpecifyKind(request.JoiningDate, DateTimeKind.Utc),
            Status = request.Status,
            MedicalNotes = request.MedicalNotes,
            JerseySize = request.JerseySize
        };

        db.Players.Add(player);
        await db.SaveChangesAsync();

        db.PlayerStatistics.Add(new PlayerStatistic { PlayerId = player.Id });
        await db.SaveChangesAsync();

        return MapToResponse(player);
    }

    public async Task<PlayerResponse?> UpdateAsync(int id, UpdatePlayerRequest request)
    {
        var player = await db.Players.Include(p => p.Statistics).FirstOrDefaultAsync(p => p.Id == id);
        if (player == null) return null;

        player.FullName = request.FullName;
        player.JerseyNumber = request.JerseyNumber;
        player.DateOfBirth = DateTime.SpecifyKind(request.DateOfBirth, DateTimeKind.Utc);
        player.Height = request.Height;
        player.Weight = request.Weight;
        player.Position = request.Position;
        player.BloodGroup = request.BloodGroup;
        player.Mobile = request.Mobile;
        player.ParentContact = request.ParentContact;
        player.EmergencyContact = request.EmergencyContact;
        player.Address = request.Address;
        player.JoiningDate = DateTime.SpecifyKind(request.JoiningDate, DateTimeKind.Utc);
        player.Status = request.Status;
        player.MedicalNotes = request.MedicalNotes;
        player.JerseySize = request.JerseySize;
        player.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return MapToResponse(player);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var player = await db.Players.FindAsync(id);
        if (player == null) return false;

        db.Players.Remove(player);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<string?> UploadPhotoAsync(int id, IFormFile photo)
    {
        var player = await db.Players.FindAsync(id);
        if (player == null) return null;

        var folder = Path.Combine(env.WebRootPath, "uploads", "players", id.ToString());
        Directory.CreateDirectory(folder);
        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(photo.FileName)}";
        var filePath = Path.Combine(folder, fileName);

        await using var stream = File.Create(filePath);
        await photo.CopyToAsync(stream);

        player.PhotoPath = fileName;
        player.UpdatedAt = DateTime.UtcNow;

        // Backup to Drive
        var driveId = await driveService.UploadFileAsync(filePath, fileName, photo.ContentType, "Players/Photos");
        player.PhotoDriveId = driveId;

        await db.SaveChangesAsync();
        return $"/uploads/players/{id}/{fileName}";
    }

    private static PlayerResponse MapToResponse(Player p) => new()
    {
        Id = p.Id,
        FullName = p.FullName,
        JerseyNumber = p.JerseyNumber,
        DateOfBirth = p.DateOfBirth,
        Age = p.Age,
        Height = p.Height,
        Weight = p.Weight,
        Position = p.Position.ToString(),
        BloodGroup = p.BloodGroup.ToString(),
        Mobile = p.Mobile,
        ParentContact = p.ParentContact,
        EmergencyContact = p.EmergencyContact,
        Address = p.Address,
        JoiningDate = p.JoiningDate,
        Status = p.Status.ToString(),
        MedicalNotes = p.MedicalNotes,
        JerseySize = p.JerseySize,
        PhotoUrl = p.PhotoPath != null ? $"/uploads/players/{p.Id}/{p.PhotoPath}" : null,
        Statistics = p.Statistics == null ? null : new PlayerStatisticResponse
        {
            TotalMatches = p.Statistics.TotalMatches,
            TotalPoints = p.Statistics.TotalPoints,
            TotalRebounds = p.Statistics.TotalRebounds,
            TotalAssists = p.Statistics.TotalAssists,
            TotalSteals = p.Statistics.TotalSteals,
            TotalBlocks = p.Statistics.TotalBlocks,
            TotalTurnovers = p.Statistics.TotalTurnovers,
            TotalMinutes = p.Statistics.TotalMinutes,
            MvpAwards = p.Statistics.MvpAwards,
            FieldGoalPercentage = p.Statistics.FieldGoalPercentage,
            ThreePointPercentage = p.Statistics.ThreePointPercentage,
            FreeThrowPercentage = p.Statistics.FreeThrowPercentage
        }
    };
}
