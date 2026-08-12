using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PBCApp.Models;

public class Expense
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Description { get; set; } = string.Empty;

    public ExpenseCategory Category { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal Amount { get; set; }

    public DateOnly Date { get; set; }

    [MaxLength(300)]
    public string? Notes { get; set; }

    public string? BillPath { get; set; }
    public string? BillDriveId { get; set; }

    public int? TournamentId { get; set; }
    public Tournament? Tournament { get; set; }

    public string? CreatedByUserId { get; set; }
    [ForeignKey(nameof(CreatedByUserId))]
    public ApplicationUser? CreatedBy { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Player claim fields
    public bool IsPlayerClaim { get; set; } = false;
    public ClaimStatus ClaimStatus { get; set; } = ClaimStatus.None;
    public string? ClaimNotes { get; set; }
    public string? ApprovedByUserId { get; set; }
    [ForeignKey(nameof(ApprovedByUserId))]
    public ApplicationUser? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }

    public ICollection<ExpenseBill> Bills { get; set; } = [];
}
