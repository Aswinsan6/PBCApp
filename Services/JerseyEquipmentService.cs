using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class JerseyService(ApplicationDbContext db) : IJerseyService
{
    public async Task<List<JerseyResponse>> GetAllAsync() =>
        await db.Jerseys
            .Include(j => j.AssignedToPlayer)
            .OrderBy(j => j.JerseyNumber)
            .Select(j => new JerseyResponse
            {
                Id = j.Id,
                JerseyNumber = j.JerseyNumber,
                Size = j.Size,
                Condition = j.Condition.ToString(),
                IsAvailable = j.AssignedToPlayerId == null,
                AssignedToPlayerId = j.AssignedToPlayerId,
                AssignedToPlayerName = j.AssignedToPlayer != null ? j.AssignedToPlayer.FullName : null,
                AssignedDate = j.AssignedDate,
                ReturnedDate = j.ReturnedDate,
                Notes = j.Notes
            }).ToListAsync();

    public async Task<JerseyResponse> CreateAsync(CreateJerseyRequest request)
    {
        var jersey = new Jersey
        {
            JerseyNumber = request.JerseyNumber,
            Size = request.Size,
            Condition = request.Condition,
            Notes = request.Notes
        };
        db.Jerseys.Add(jersey);
        await db.SaveChangesAsync();
        return new JerseyResponse
        {
            Id = jersey.Id,
            JerseyNumber = jersey.JerseyNumber,
            Size = jersey.Size,
            Condition = jersey.Condition.ToString(),
            IsAvailable = true,
            Notes = jersey.Notes
        };
    }

    public async Task<JerseyResponse?> AssignAsync(int jerseyId, AssignJerseyRequest request)
    {
        var jersey = await db.Jerseys
            .Include(j => j.AssignedToPlayer)
            .FirstOrDefaultAsync(j => j.Id == jerseyId);
        if (jersey == null) return null;

        jersey.AssignedToPlayerId = request.PlayerId;
        jersey.AssignedDate = request.AssignedDate;
        jersey.ReturnedDate = null;
        await db.SaveChangesAsync();

        await db.Entry(jersey).Reference(j => j.AssignedToPlayer).LoadAsync();
        return MapToResponse(jersey);
    }

    public async Task<JerseyResponse?> ReturnAsync(int jerseyId, ReturnJerseyRequest request)
    {
        var jersey = await db.Jerseys
            .Include(j => j.AssignedToPlayer)
            .FirstOrDefaultAsync(j => j.Id == jerseyId);
        if (jersey == null) return null;

        jersey.AssignedToPlayerId = null;
        jersey.ReturnedDate = request.ReturnedDate;
        jersey.Condition = request.Condition;
        jersey.Notes = request.Notes ?? jersey.Notes;
        await db.SaveChangesAsync();

        return MapToResponse(jersey);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var jersey = await db.Jerseys.FindAsync(id);
        if (jersey == null) return false;
        db.Jerseys.Remove(jersey);
        await db.SaveChangesAsync();
        return true;
    }

    private static JerseyResponse MapToResponse(Jersey j) => new()
    {
        Id = j.Id,
        JerseyNumber = j.JerseyNumber,
        Size = j.Size,
        Condition = j.Condition.ToString(),
        IsAvailable = j.AssignedToPlayerId == null,
        AssignedToPlayerId = j.AssignedToPlayerId,
        AssignedToPlayerName = j.AssignedToPlayer?.FullName,
        AssignedDate = j.AssignedDate,
        ReturnedDate = j.ReturnedDate,
        Notes = j.Notes
    };
}

public class EquipmentService(ApplicationDbContext db) : IEquipmentService
{
    public async Task<List<EquipmentResponse>> GetAllAsync() =>
        await db.Equipments.OrderBy(e => e.Type).ThenBy(e => e.Name)
            .Select(e => new EquipmentResponse
            {
                Id = e.Id,
                Name = e.Name,
                Type = e.Type.ToString(),
                Quantity = e.Quantity,
                Condition = e.Condition.ToString(),
                Notes = e.Notes,
                UpdatedAt = e.UpdatedAt ?? e.CreatedAt
            }).ToListAsync();

    public async Task<EquipmentResponse> CreateAsync(CreateEquipmentRequest request)
    {
        var eq = new Equipment
        {
            Name = request.Name,
            Type = request.Type,
            Quantity = request.Quantity,
            Condition = request.Condition,
            Notes = request.Notes
        };
        db.Equipments.Add(eq);
        await db.SaveChangesAsync();
        return new EquipmentResponse
        {
            Id = eq.Id, Name = eq.Name, Type = eq.Type.ToString(),
            Quantity = eq.Quantity, Condition = eq.Condition.ToString(),
            Notes = eq.Notes, UpdatedAt = eq.CreatedAt
        };
    }

    public async Task<EquipmentResponse?> UpdateAsync(int id, CreateEquipmentRequest request)
    {
        var eq = await db.Equipments.FindAsync(id);
        if (eq == null) return null;

        eq.Name = request.Name;
        eq.Type = request.Type;
        eq.Quantity = request.Quantity;
        eq.Condition = request.Condition;
        eq.Notes = request.Notes;
        eq.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        return new EquipmentResponse
        {
            Id = eq.Id, Name = eq.Name, Type = eq.Type.ToString(),
            Quantity = eq.Quantity, Condition = eq.Condition.ToString(),
            Notes = eq.Notes, UpdatedAt = eq.UpdatedAt ?? eq.CreatedAt
        };
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var eq = await db.Equipments.FindAsync(id);
        if (eq == null) return false;
        db.Equipments.Remove(eq);
        await db.SaveChangesAsync();
        return true;
    }
}
