namespace PBCApp.DTOs;

// ── Dashboard ─────────────────────────────────────────────────────────────────

public class DashboardResponse
{
    public int TotalPlayers { get; set; }
    public int ActivePlayers { get; set; }
    public decimal PendingFees { get; set; }
    public decimal CurrentBalance { get; set; }
    public decimal TotalIncome { get; set; }
    public decimal TotalExpenses { get; set; }
    public decimal RecentExpenses { get; set; }
    public decimal RecentIncome { get; set; }

    public TodayAttendanceSummary TodayAttendance { get; set; } = new();
    public UpcomingTournamentInfo? UpcomingTournament { get; set; }

    public List<MonthlyFinanceData> MonthlyFinance { get; set; } = [];
    public List<MonthlyAttendanceData> MonthlyAttendance { get; set; } = [];
    public List<TopPlayerData> TopScorers { get; set; } = [];
    public List<TopPlayerData> TopRebounders { get; set; } = [];
    public List<RecentActivityData> RecentActivities { get; set; } = [];
}

public class TodayAttendanceSummary
{
    public int TotalPlayers { get; set; }
    public int Present { get; set; }
    public int Absent { get; set; }
    public int Late { get; set; }
    public int Excused { get; set; }
}

public class UpcomingTournamentInfo
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Venue { get; set; }
    public DateOnly StartDate { get; set; }
    public int DaysRemaining { get; set; }
}

public class MonthlyFinanceData
{
    public int Year { get; set; }
    public int Month { get; set; }
    public string MonthName { get; set; } = string.Empty;
    public decimal Income { get; set; }
    public decimal Expenses { get; set; }
}

public class MonthlyAttendanceData
{
    public int Year { get; set; }
    public int Month { get; set; }
    public string MonthName { get; set; } = string.Empty;
    public decimal AttendancePercentage { get; set; }
}

public class TopPlayerData
{
    public int PlayerId { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public int JerseyNumber { get; set; }
    public string? PhotoUrl { get; set; }
    public decimal Value { get; set; }
    public string StatLabel { get; set; } = string.Empty;
}

public class RecentActivityData
{
    public string Type { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
}

public class ApiResponse<T>
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public T? Data { get; set; }
    public List<string> Errors { get; set; } = [];

    public static ApiResponse<T> Ok(T data, string? message = null) =>
        new() { Success = true, Data = data, Message = message };

    public static ApiResponse<T> Fail(string message, List<string>? errors = null) =>
        new() { Success = false, Message = message, Errors = errors ?? [] };
}
