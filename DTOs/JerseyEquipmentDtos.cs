using PBCApp.Models;

namespace PBCApp.DTOs;

// ── Jersey ────────────────────────────────────────────────────────────────────

public class CreateJerseyRequest
{
    public int JerseyNumber { get; set; }
    public string? Size { get; set; }
    public JerseyCondition Condition { get; set; } = JerseyCondition.New;
    public string? Notes { get; set; }
}

public class AssignJerseyRequest
{
    public int PlayerId { get; set; }
    public DateOnly AssignedDate { get; set; }
}

public class ReturnJerseyRequest
{
    public DateOnly ReturnedDate { get; set; }
    public JerseyCondition Condition { get; set; }
    public string? Notes { get; set; }
}

public class JerseyResponse
{
    public int Id { get; set; }
    public int JerseyNumber { get; set; }
    public string? Size { get; set; }
    public string Condition { get; set; } = string.Empty;
    public bool IsAvailable { get; set; }
    public int? AssignedToPlayerId { get; set; }
    public string? AssignedToPlayerName { get; set; }
    public DateOnly? AssignedDate { get; set; }
    public DateOnly? ReturnedDate { get; set; }
    public string? Notes { get; set; }
}

// ── Equipment ─────────────────────────────────────────────────────────────────

public class CreateEquipmentRequest
{
    public string Name { get; set; } = string.Empty;
    public EquipmentType Type { get; set; }
    public int Quantity { get; set; }
    public EquipmentCondition Condition { get; set; } = EquipmentCondition.New;
    public string? Notes { get; set; }
}

public class EquipmentResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public string Condition { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTime UpdatedAt { get; set; }
}
