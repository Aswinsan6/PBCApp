using PBCApp.Models;

namespace PBCApp.DTOs;

// ── Expenses ──────────────────────────────────────────────────────────────────

public class CreateExpenseRequest
{
    public string Description { get; set; } = string.Empty;
    public ExpenseCategory Category { get; set; }
    public decimal Amount { get; set; }
    public DateOnly Date { get; set; }
    public string? Notes { get; set; }
    public int? TournamentId { get; set; }
}

public class ExpenseResponse
{
    public int Id { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public DateOnly Date { get; set; }
    public string? Notes { get; set; }
    public string? BillUrl { get; set; }
    public List<string> BillUrls { get; set; } = [];
    public int? TournamentId { get; set; }
    public string? TournamentName { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime CreatedAt { get; set; }
    // Claim fields
    public bool IsPlayerClaim { get; set; }
    public string ClaimStatus { get; set; } = "None";
    public string? ClaimNotes { get; set; }
    public string? ApprovedByName { get; set; }
    public DateTime? ApprovedAt { get; set; }
}

public class UpdateExpenseRequest
{
    public string Description { get; set; } = string.Empty;
    public ExpenseCategory Category { get; set; }
    public decimal Amount { get; set; }
    public DateOnly Date { get; set; }
    public string? Notes { get; set; }
    public int? TournamentId { get; set; }
}

public class ClaimExpenseRequest
{
    public string Description { get; set; } = string.Empty;
    public ExpenseCategory Category { get; set; }
    public decimal Amount { get; set; }
    public DateOnly Date { get; set; }
    public string? Notes { get; set; }
    public int? TournamentId { get; set; }
}

public class UpdateClaimStatusRequest
{
    public ClaimStatus Status { get; set; }
    public string? ClaimNotes { get; set; }
}

public class ExpenseSummaryResponse
{
    public decimal TotalExpenses { get; set; }
    public Dictionary<string, decimal> ByCategory { get; set; } = [];
    public List<MonthlyExpenseData> Monthly { get; set; } = [];
}

public class MonthlyExpenseData
{
    public int Year { get; set; }
    public int Month { get; set; }
    public decimal Amount { get; set; }
}
