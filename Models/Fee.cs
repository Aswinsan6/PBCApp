using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PBCApp.Models;

public class Fee
{
    public int Id { get; set; }
    public int PlayerId { get; set; }
    public Player Player { get; set; } = null!;

    public FeeType FeeType { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal Amount { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal PaidAmount { get; set; }

    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

    public DateOnly DueDate { get; set; }
    public DateOnly? PaidDate { get; set; }

    [MaxLength(50)]
    public string? ReceiptNumber { get; set; }

    [MaxLength(300)]
    public string? Notes { get; set; }

    public int? TournamentId { get; set; }
    public Tournament? Tournament { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
