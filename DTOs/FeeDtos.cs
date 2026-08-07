using PBCApp.Models;

namespace PBCApp.DTOs;

// ── Fees ──────────────────────────────────────────────────────────────────────

public class CreateFeeRequest
{
    public int PlayerId { get; set; }
    public FeeType FeeType { get; set; }
    public decimal Amount { get; set; }
    public DateOnly DueDate { get; set; }
    public int? TournamentId { get; set; }
    public string? Notes { get; set; }
}

public class RecordPaymentRequest
{
    public int FeeId { get; set; }
    public decimal PaidAmount { get; set; }
    public DateOnly PaidDate { get; set; }
    public string? ReceiptNumber { get; set; }
}

public class FeeResponse
{
    public int Id { get; set; }
    public int PlayerId { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public string FeeType { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateOnly DueDate { get; set; }
    public DateOnly? PaidDate { get; set; }
    public string? ReceiptNumber { get; set; }
    public string? Notes { get; set; }
    public string? TournamentName { get; set; }
}

public class FeeSummaryResponse
{
    public decimal TotalCollected { get; set; }
    public decimal TotalPending { get; set; }
    public decimal TotalOverdue { get; set; }
    public int PendingCount { get; set; }
    public int OverdueCount { get; set; }
}
