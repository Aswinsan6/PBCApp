using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PBCApp.Models;

public class Sponsor
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Column(TypeName = "decimal(12,2)")]
    public decimal Amount { get; set; }

    public string? LogoPath { get; set; }

    [MaxLength(100)]
    public string? ContactPerson { get; set; }

    [MaxLength(15)]
    public string? ContactMobile { get; set; }

    [MaxLength(200)]
    public string? Email { get; set; }

    public DateOnly? ExpiryDate { get; set; }

    public bool IsActive { get; set; } = true;

    [MaxLength(300)]
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
