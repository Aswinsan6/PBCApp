using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class Equipment
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public EquipmentType Type { get; set; }

    public int Quantity { get; set; }

    public EquipmentCondition Condition { get; set; } = EquipmentCondition.New;

    [MaxLength(300)]
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
