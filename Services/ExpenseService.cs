using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class ExpenseService(
    ApplicationDbContext db,
    IWebHostEnvironment env,
    IGoogleDriveService driveService) : IExpenseService
{
    public async Task<List<ExpenseResponse>> GetAllAsync(DateOnly? from = null, DateOnly? to = null)
    {
        var query = db.Expenses
            .Include(e => e.Tournament)
            .Include(e => e.CreatedBy)
            .Include(e => e.ApprovedBy)
            .Include(e => e.Bills)
            .AsQueryable();

        if (from.HasValue) query = query.Where(e => e.Date >= from.Value);
        if (to.HasValue) query = query.Where(e => e.Date <= to.Value);

        var list = await query.OrderByDescending(e => e.Date).ToListAsync();
        return list.Select(ToResponse).ToList();
    }

    public async Task<ExpenseResponse> CreateAsync(CreateExpenseRequest request, string userId)
    {
        var expense = new Expense
        {
            Description = request.Description,
            Category = request.Category,
            Amount = request.Amount,
            Date = request.Date,
            Notes = request.Notes,
            TournamentId = request.TournamentId,
            CreatedByUserId = userId
        };

        db.Expenses.Add(expense);
        await db.SaveChangesAsync();

        if (expense.TournamentId.HasValue)
            await db.Entry(expense).Reference(e => e.Tournament).LoadAsync();

        return ToResponse(expense);
    }

    public async Task<ExpenseResponse?> UpdateAsync(int id, UpdateExpenseRequest request)
    {
        var expense = await db.Expenses
            .Include(e => e.Tournament)
            .Include(e => e.CreatedBy)
            .FirstOrDefaultAsync(e => e.Id == id);
        if (expense == null) return null;

        expense.Description = request.Description;
        expense.Category = request.Category;
        expense.Amount = request.Amount;
        expense.Date = request.Date;
        expense.Notes = request.Notes;
        expense.TournamentId = request.TournamentId;

        await db.SaveChangesAsync();
        await db.Entry(expense).Collection(e => e.Bills).LoadAsync();
        return ToResponse(expense);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var expense = await db.Expenses.Include(e => e.Bills).FirstOrDefaultAsync(e => e.Id == id);
        if (expense == null) return false;
        db.Expenses.Remove(expense);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<ExpenseResponse> ClaimAsync(ClaimExpenseRequest request, string userId)
    {
        var expense = new Expense
        {
            Description = request.Description,
            Category = request.Category,
            Amount = request.Amount,
            Date = request.Date,
            Notes = request.Notes,
            TournamentId = request.TournamentId,
            CreatedByUserId = userId,
            IsPlayerClaim = true,
            ClaimStatus = ClaimStatus.Pending
        };

        db.Expenses.Add(expense);
        await db.SaveChangesAsync();

        await db.Entry(expense).Reference(e => e.CreatedBy).LoadAsync();

        return ToResponse(expense);
    }

    public async Task<ExpenseResponse?> UpdateClaimStatusAsync(int id, UpdateClaimStatusRequest request, string approverUserId)
    {
        var expense = await db.Expenses
            .Include(e => e.CreatedBy)
            .Include(e => e.ApprovedBy)
            .FirstOrDefaultAsync(e => e.Id == id && e.IsPlayerClaim);
        if (expense == null) return null;

        expense.ClaimStatus = request.Status;
        expense.ClaimNotes = request.ClaimNotes;
        expense.ApprovedByUserId = approverUserId;
        expense.ApprovedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        await db.Entry(expense).Reference(e => e.ApprovedBy).LoadAsync();
        await db.Entry(expense).Collection(e => e.Bills).LoadAsync();
        return ToResponse(expense);
    }

    public async Task<bool> UploadBillAsync(int id, IFormFile bill)
    {
        var expense = await db.Expenses.FindAsync(id);
        if (expense == null) return false;

        var folder = Path.Combine(env.WebRootPath, "uploads", "bills", id.ToString());
        Directory.CreateDirectory(folder);
        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(bill.FileName)}";
        var filePath = Path.Combine(folder, fileName);

        await using var stream = File.Create(filePath);
        await bill.CopyToAsync(stream);

        var driveId = await driveService.UploadFileAsync(filePath, fileName, bill.ContentType, "Bills");

        // Add to multi-bill table
        db.ExpenseBills.Add(new ExpenseBill
        {
            ExpenseId = id,
            FileName = bill.FileName,
            DriveId = driveId,
            UploadedAt = DateTime.UtcNow
        });

        // Keep legacy single-bill fields for backward compat
        expense.BillPath = fileName;
        expense.BillDriveId = driveId;

        await db.SaveChangesAsync();
        return true;
    }

    private static ExpenseResponse ToResponse(Expense e) => new()
    {
        Id = e.Id,
        Description = e.Description,
        Category = e.Category.ToString(),
        Amount = e.Amount,
        Date = e.Date,
        Notes = e.Notes,
        BillUrl = e.BillDriveId != null ? $"https://drive.google.com/file/d/{e.BillDriveId}/view" : null,
        BillUrls = e.Bills
            .Where(b => b.DriveId != null)
            .Select(b => $"https://drive.google.com/file/d/{b.DriveId}/view")
            .ToList(),
        TournamentId = e.TournamentId,
        TournamentName = e.Tournament?.Name,
        CreatedByName = e.CreatedBy?.FullName,
        CreatedAt = e.CreatedAt,
        IsPlayerClaim = e.IsPlayerClaim,
        ClaimStatus = e.ClaimStatus.ToString(),
        ClaimNotes = e.ClaimNotes,
        ApprovedByName = e.ApprovedBy?.FullName,
        ApprovedAt = e.ApprovedAt
    };

    public async Task<ExpenseSummaryResponse> GetSummaryAsync(int year)
    {
        var expenses = await db.Expenses
            .Where(e => e.Date.Year == year)
            .ToListAsync();

        var byCategory = expenses
            .GroupBy(e => e.Category.ToString())
            .ToDictionary(g => g.Key, g => g.Sum(e => e.Amount));

        var monthly = expenses
            .GroupBy(e => new { e.Date.Year, e.Date.Month })
            .Select(g => new MonthlyExpenseData
            {
                Year = g.Key.Year,
                Month = g.Key.Month,
                Amount = g.Sum(e => e.Amount)
            })
            .OrderBy(m => m.Month)
            .ToList();

        return new ExpenseSummaryResponse
        {
            TotalExpenses = expenses.Sum(e => e.Amount),
            ByCategory = byCategory,
            Monthly = monthly
        };
    }
}
