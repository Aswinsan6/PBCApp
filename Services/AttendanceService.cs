using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class AttendanceService(ApplicationDbContext db) : IAttendanceService
{
    public async Task MarkAttendanceAsync(MarkAttendanceRequest request, string markedByUserId)
    {
        foreach (var entry in request.Entries)
        {
            var existing = await db.Attendances
                .FirstOrDefaultAsync(a => a.PlayerId == entry.PlayerId && a.Date == request.Date);

            if (existing != null)
            {
                existing.Status = entry.Status;
                existing.Notes = entry.Notes;
            }
            else
            {
                db.Attendances.Add(new Attendance
                {
                    PlayerId = entry.PlayerId,
                    Date = request.Date,
                    Status = entry.Status,
                    Notes = entry.Notes,
                    MarkedByUserId = markedByUserId
                });
            }
        }
        await db.SaveChangesAsync();
    }

    public async Task<List<AttendanceResponse>> GetByDateAsync(DateOnly date) =>
        await db.Attendances
            .Include(a => a.Player)
            .Where(a => a.Date == date)
            .OrderBy(a => a.Player.JerseyNumber)
            .Select(a => new AttendanceResponse
            {
                Id = a.Id,
                PlayerId = a.PlayerId,
                PlayerName = a.Player.FullName,
                JerseyNumber = a.Player.JerseyNumber,
                Date = a.Date,
                Status = a.Status.ToString(),
                Notes = a.Notes
            }).ToListAsync();

    public async Task<AttendanceSummaryResponse> GetSummaryAsync(DateOnly date)
    {
        var records = await db.Attendances.Where(a => a.Date == date).ToListAsync();
        var total = await db.Players.CountAsync(p => p.Status == PlayerStatus.Active);
        var present = records.Count(a => a.Status == AttendanceStatus.Present);
        return new AttendanceSummaryResponse
        {
            Date = date,
            TotalPlayers = total,
            Present = present,
            Absent = records.Count(a => a.Status == AttendanceStatus.Absent),
            Late = records.Count(a => a.Status == AttendanceStatus.Late),
            Excused = records.Count(a => a.Status == AttendanceStatus.Excused),
            AttendancePercentage = total > 0 ? Math.Round((decimal)present / total * 100, 2) : 0
        };
    }

    public async Task<PlayerMonthlyAttendanceResponse> GetPlayerMonthlyAsync(int playerId, int month, int year)
    {
        var player = await db.Players.FindAsync(playerId);
        var from = new DateOnly(year, month, 1);
        var to = from.AddMonths(1).AddDays(-1);

        var records = await db.Attendances
            .Where(a => a.PlayerId == playerId && a.Date >= from && a.Date <= to)
            .ToListAsync();

        var presentDays = records.Count(a => a.Status is AttendanceStatus.Present or AttendanceStatus.Late);
        var totalDays = records.Count;

        return new PlayerMonthlyAttendanceResponse
        {
            PlayerId = playerId,
            PlayerName = player?.FullName ?? string.Empty,
            Month = month,
            Year = year,
            TotalDays = totalDays,
            PresentDays = presentDays,
            AttendancePercentage = totalDays > 0 ? Math.Round((decimal)presentDays / totalDays * 100, 2) : 0
        };
    }

    public async Task<List<AttendanceSummaryResponse>> GetMonthlyOverviewAsync(int month, int year)
    {
        var from = new DateOnly(year, month, 1);
        var to = from.AddMonths(1).AddDays(-1);
        var total = await db.Players.CountAsync(p => p.Status == PlayerStatus.Active);

        var grouped = await db.Attendances
            .Where(a => a.Date >= from && a.Date <= to)
            .GroupBy(a => a.Date)
            .Select(g => new
            {
                Date = g.Key,
                Present = g.Count(a => a.Status == AttendanceStatus.Present),
                Absent = g.Count(a => a.Status == AttendanceStatus.Absent),
                Late = g.Count(a => a.Status == AttendanceStatus.Late),
                Excused = g.Count(a => a.Status == AttendanceStatus.Excused)
            })
            .OrderBy(g => g.Date)
            .ToListAsync();

        return grouped.Select(g => new AttendanceSummaryResponse
        {
            Date = g.Date,
            TotalPlayers = total,
            Present = g.Present,
            Absent = g.Absent,
            Late = g.Late,
            Excused = g.Excused,
            AttendancePercentage = total > 0 ? Math.Round((decimal)g.Present / total * 100, 2) : 0
        }).ToList();
    }
}
