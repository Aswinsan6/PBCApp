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
            .AsQueryable();

        if (from.HasValue) query = query.Where(e => e.Date >= from.Value);
        if (to.HasValue) query = query.Where(e => e.Date <= to.Value);

        return await query.OrderByDescending(e => e.Date)
            .Select(e => new ExpenseResponse
            {
                Id = e.Id,
                Description = e.Description,
                Category = e.Category.ToString(),
                Amount = e.Amount,
                Date = e.Date,
                Notes = e.Notes,
                BillUrl = e.BillPath != null ? $"/uploads/bills/{e.Id}/{e.BillPath}" : null,
                TournamentName = e.Tournament != null ? e.Tournament.Name : null,
                CreatedByName = e.CreatedBy != null ? e.CreatedBy.FullName : null,
                CreatedAt = e.CreatedAt,
                IsPlayerClaim = e.IsPlayerClaim,
                ClaimStatus = e.ClaimStatus.ToString(),
                ClaimNotes = e.ClaimNotes,
                ApprovedByName = e.ApprovedBy != null ? e.ApprovedBy.FullName : null,
                ApprovedAt = e.ApprovedAt
            }).ToListAsync();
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

        return new ExpenseResponse
        {
            Id = expense.Id,
            Description = expense.Description,
            Category = expense.Category.ToString(),
            Amount = expense.Amount,
            Date = expense.Date,
            Notes = expense.Notes,
            TournamentName = expense.Tournament?.Name,
            CreatedAt = expense.CreatedAt
        };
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

        return new ExpenseResponse
        {
            Id = expense.Id,
            Description = expense.Description,
            Category = expense.Category.ToString(),
            Amount = expense.Amount,
            Date = expense.Date,
            Notes = expense.Notes,
            BillUrl = expense.BillPath != null ? $"/uploads/bills/{expense.Id}/{expense.BillPath}" : null,
            TournamentName = expense.Tournament?.Name,
            CreatedByName = expense.CreatedBy?.FullName,
            CreatedAt = expense.CreatedAt
        };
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

        return new ExpenseResponse
        {
            Id = expense.Id,
            Description = expense.Description,
            Category = expense.Category.ToString(),
            Amount = expense.Amount,
            Date = expense.Date,
            Notes = expense.Notes,
            TournamentName = null,
            CreatedByName = expense.CreatedBy?.FullName,
            CreatedAt = expense.CreatedAt,
            IsPlayerClaim = true,
            ClaimStatus = ClaimStatus.Pending.ToString()
        };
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

        return new ExpenseResponse
        {
            Id = expense.Id,
            Description = expense.Description,
            Category = expense.Category.ToString(),
            Amount = expense.Amount,
            Date = expense.Date,
            Notes = expense.Notes,
            BillUrl = expense.BillPath != null ? $"/uploads/bills/{expense.Id}/{expense.BillPath}" : null,
            CreatedByName = expense.CreatedBy?.FullName,
            CreatedAt = expense.CreatedAt,
            IsPlayerClaim = expense.IsPlayerClaim,
            ClaimStatus = expense.ClaimStatus.ToString(),
            ClaimNotes = expense.ClaimNotes,
            ApprovedByName = expense.ApprovedBy?.FullName,
            ApprovedAt = expense.ApprovedAt
        };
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

        expense.BillPath = fileName;
        var driveId = await driveService.UploadFileAsync(filePath, fileName, bill.ContentType, "Bills");
        expense.BillDriveId = driveId;

        await db.SaveChangesAsync();
        return true;
    }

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
