using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class SponsorService(
    ApplicationDbContext db,
    IWebHostEnvironment env) : ISponsorService
{
    public async Task<List<SponsorResponse>> GetAllAsync() =>
        await db.Sponsors.OrderByDescending(s => s.Amount)
            .Select(s => new SponsorResponse
            {
                Id = s.Id,
                Name = s.Name,
                Amount = s.Amount,
                LogoUrl = s.LogoPath != null ? $"/uploads/sponsors/{s.Id}/{s.LogoPath}" : null,
                ContactPerson = s.ContactPerson,
                ContactMobile = s.ContactMobile,
                Email = s.Email,
                ExpiryDate = s.ExpiryDate,
                IsActive = s.IsActive,
                Notes = s.Notes
            }).ToListAsync();

    public async Task<SponsorResponse> CreateAsync(CreateSponsorRequest request, string userId)
    {
        var sponsor = new Sponsor
        {
            Name = request.Name,
            Amount = request.Amount,
            ContactPerson = request.ContactPerson,
            ContactMobile = request.ContactMobile,
            Email = request.Email,
            ExpiryDate = request.ExpiryDate,
            Notes = request.Notes
        };
        db.Sponsors.Add(sponsor);
        await db.SaveChangesAsync();
        return new SponsorResponse
        {
            Id = sponsor.Id, Name = sponsor.Name, Amount = sponsor.Amount,
            ContactPerson = sponsor.ContactPerson, ContactMobile = sponsor.ContactMobile,
            Email = sponsor.Email, ExpiryDate = sponsor.ExpiryDate,
            IsActive = sponsor.IsActive, Notes = sponsor.Notes
        };
    }

    public async Task<SponsorResponse?> UpdateAsync(int id, CreateSponsorRequest request)
    {
        var sponsor = await db.Sponsors.FindAsync(id);
        if (sponsor == null) return null;

        sponsor.Name = request.Name;
        sponsor.Amount = request.Amount;
        sponsor.ContactPerson = request.ContactPerson;
        sponsor.ContactMobile = request.ContactMobile;
        sponsor.Email = request.Email;
        sponsor.ExpiryDate = request.ExpiryDate;
        sponsor.Notes = request.Notes;
        await db.SaveChangesAsync();

        return new SponsorResponse
        {
            Id = sponsor.Id, Name = sponsor.Name, Amount = sponsor.Amount,
            LogoUrl = sponsor.LogoPath != null ? $"/uploads/sponsors/{id}/{sponsor.LogoPath}" : null,
            ContactPerson = sponsor.ContactPerson, ContactMobile = sponsor.ContactMobile,
            Email = sponsor.Email, ExpiryDate = sponsor.ExpiryDate,
            IsActive = sponsor.IsActive, Notes = sponsor.Notes
        };
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var sponsor = await db.Sponsors.FindAsync(id);
        if (sponsor == null) return false;
        db.Sponsors.Remove(sponsor);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<string?> UploadLogoAsync(int id, IFormFile logo)
    {
        var sponsor = await db.Sponsors.FindAsync(id);
        if (sponsor == null) return null;

        var folder = Path.Combine(env.WebRootPath, "uploads", "sponsors", id.ToString());
        Directory.CreateDirectory(folder);
        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(logo.FileName)}";
        var filePath = Path.Combine(folder, fileName);

        await using var stream = File.Create(filePath);
        await logo.CopyToAsync(stream);

        sponsor.LogoPath = fileName;
        await db.SaveChangesAsync();
        return $"/uploads/sponsors/{id}/{fileName}";
    }
}
