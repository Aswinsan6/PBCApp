using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class DashboardService(ApplicationDbContext db) : IDashboardService
{
    public async Task<DashboardResponse> GetDashboardAsync()
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        var currentMonth = today.Month;
        var currentYear = today.Year;

        var totalPlayers = await db.Players.CountAsync();
        var activePlayers = await db.Players.CountAsync(p => p.Status == PlayerStatus.Active);

        var totalIncome = await db.Fees.SumAsync(f => f.PaidAmount);
        var totalExpenses = await db.Expenses.SumAsync(e => e.Amount);

        var pendingFees = await db.Fees
            .Where(f => f.Status == PaymentStatus.Pending || f.Status == PaymentStatus.Partial || f.Status == PaymentStatus.Overdue)
            .SumAsync(f => f.Amount - f.PaidAmount);

        var recentFrom = today.AddDays(-30);
        var recentIncome = await db.Fees
            .Where(f => f.PaidDate >= recentFrom)
            .SumAsync(f => f.PaidAmount);
        var recentExpenses = await db.Expenses
            .Where(e => e.Date >= recentFrom)
            .SumAsync(e => e.Amount);

        // Today's attendance
        var todayAttendance = await db.Attendances
            .Where(a => a.Date == today)
            .GroupBy(_ => 1)
            .Select(g => new TodayAttendanceSummary
            {
                TotalPlayers = activePlayers,
                Present = g.Count(a => a.Status == AttendanceStatus.Present),
                Absent = g.Count(a => a.Status == AttendanceStatus.Absent),
                Late = g.Count(a => a.Status == AttendanceStatus.Late),
                Excused = g.Count(a => a.Status == AttendanceStatus.Excused)
            })
            .FirstOrDefaultAsync() ?? new TodayAttendanceSummary { TotalPlayers = activePlayers };

        // Upcoming tournament
        var upcomingTournament = await db.Tournaments
            .Where(t => t.StartDate >= today && t.Status == TournamentStatus.Upcoming)
            .OrderBy(t => t.StartDate)
            .Select(t => new UpcomingTournamentInfo
            {
                Id = t.Id,
                Name = t.Name,
                Venue = t.Venue,
                StartDate = t.StartDate,
                DaysRemaining = t.StartDate.DayNumber - today.DayNumber
            })
            .FirstOrDefaultAsync();

        // Last 6 months finance
        var monthlyFinance = new List<MonthlyFinanceData>();
        for (int i = 5; i >= 0; i--)
        {
            var d = today.AddMonths(-i);
            var income = await db.Fees
                .Where(f => f.PaidDate.HasValue && f.PaidDate.Value.Month == d.Month && f.PaidDate.Value.Year == d.Year)
                .SumAsync(f => f.PaidAmount);
            var expense = await db.Expenses
                .Where(e => e.Date.Month == d.Month && e.Date.Year == d.Year)
                .SumAsync(e => e.Amount);

            monthlyFinance.Add(new MonthlyFinanceData
            {
                Year = d.Year, Month = d.Month,
                MonthName = new DateTime(d.Year, d.Month, 1).ToString("MMM"),
                Income = income,
                Expenses = expense
            });
        }

        // Last 6 months attendance
        var monthlyAttendance = new List<MonthlyAttendanceData>();
        for (int i = 5; i >= 0; i--)
        {
            var d = today.AddMonths(-i);
            var from = new DateOnly(d.Year, d.Month, 1);
            var to = from.AddMonths(1).AddDays(-1);
            var records = await db.Attendances
                .Where(a => a.Date >= from && a.Date <= to)
                .ToListAsync();
            var sessions = records.Select(a => a.Date).Distinct().Count();
            var pct = sessions > 0 && activePlayers > 0
                ? Math.Round((decimal)records.Count(a => a.Status == AttendanceStatus.Present) / (sessions * activePlayers) * 100, 2)
                : 0;

            monthlyAttendance.Add(new MonthlyAttendanceData
            {
                Year = d.Year, Month = d.Month,
                MonthName = new DateTime(d.Year, d.Month, 1).ToString("MMM"),
                AttendancePercentage = pct
            });
        }

        // Top scorers & rebounders
        var topScorers = await db.PlayerStatistics
            .Include(ps => ps.Player)
            .OrderByDescending(ps => ps.TotalPoints)
            .Take(5)
            .Select(ps => new TopPlayerData
            {
                PlayerId = ps.PlayerId,
                PlayerName = ps.Player.FullName,
                JerseyNumber = ps.Player.JerseyNumber,
                PhotoUrl = ps.Player.PhotoPath != null
                    ? $"/uploads/players/{ps.PlayerId}/{ps.Player.PhotoPath}" : null,
                Value = ps.TotalPoints,
                StatLabel = "Points"
            }).ToListAsync();

        var topRebounders = await db.PlayerStatistics
            .Include(ps => ps.Player)
            .OrderByDescending(ps => ps.TotalRebounds)
            .Take(5)
            .Select(ps => new TopPlayerData
            {
                PlayerId = ps.PlayerId,
                PlayerName = ps.Player.FullName,
                JerseyNumber = ps.Player.JerseyNumber,
                PhotoUrl = ps.Player.PhotoPath != null
                    ? $"/uploads/players/{ps.PlayerId}/{ps.Player.PhotoPath}" : null,
                Value = ps.TotalRebounds,
                StatLabel = "Rebounds"
            }).ToListAsync();

        return new DashboardResponse
        {
            TotalPlayers = totalPlayers,
            ActivePlayers = activePlayers,
            PendingFees = pendingFees,
            CurrentBalance = totalIncome - totalExpenses,
            TotalIncome = totalIncome,
            TotalExpenses = totalExpenses,
            RecentExpenses = recentExpenses,
            RecentIncome = recentIncome,
            TodayAttendance = todayAttendance,
            UpcomingTournament = upcomingTournament,
            MonthlyFinance = monthlyFinance,
            MonthlyAttendance = monthlyAttendance,
            TopScorers = topScorers,
            TopRebounders = topRebounders
        };
    }
}
