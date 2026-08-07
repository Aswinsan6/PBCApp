using PBCApp.Models;

namespace PBCApp.DTOs;

// ── Attendance ────────────────────────────────────────────────────────────────

public class MarkAttendanceRequest
{
    public DateOnly Date { get; set; }
    public List<PlayerAttendanceEntry> Entries { get; set; } = [];
}

public class PlayerAttendanceEntry
{
    public int PlayerId { get; set; }
    public AttendanceStatus Status { get; set; }
    public string? Notes { get; set; }
}

public class AttendanceResponse
{
    public int Id { get; set; }
    public int PlayerId { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public int JerseyNumber { get; set; }
    public DateOnly Date { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

public class AttendanceSummaryResponse
{
    public DateOnly Date { get; set; }
    public int TotalPlayers { get; set; }
    public int Present { get; set; }
    public int Absent { get; set; }
    public int Late { get; set; }
    public int Excused { get; set; }
    public decimal AttendancePercentage { get; set; }
}

public class PlayerMonthlyAttendanceResponse
{
    public int PlayerId { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public int Month { get; set; }
    public int Year { get; set; }
    public int TotalDays { get; set; }
    public int PresentDays { get; set; }
    public decimal AttendancePercentage { get; set; }
}
