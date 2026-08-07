using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class FeeService(ApplicationDbContext db) : IFeeService
{
    public async Task<List<FeeResponse>> GetAllAsync(int? playerId = null, PaymentStatus? status = null)
    {
        var query = db.Fees
            .Include(f => f.Player)
            .Include(f => f.Tournament)
            .AsQueryable();

        if (playerId.HasValue) query = query.Where(f => f.PlayerId == playerId.Value);
        if (status.HasValue) query = query.Where(f => f.Status == status.Value);

        return await query.OrderByDescending(f => f.DueDate)
            .Select(f => new FeeResponse
            {
                Id = f.Id,
                PlayerId = f.PlayerId,
                PlayerName = f.Player.FullName,
                FeeType = f.FeeType.ToString(),
                Amount = f.Amount,
                PaidAmount = f.PaidAmount,
                BalanceAmount = f.Amount - f.PaidAmount,
                Status = f.Status.ToString(),
                DueDate = f.DueDate,
                PaidDate = f.PaidDate,
                ReceiptNumber = f.ReceiptNumber,
                Notes = f.Notes,
                TournamentName = f.Tournament != null ? f.Tournament.Name : null
            }).ToListAsync();
    }

    public async Task<FeeResponse> CreateAsync(CreateFeeRequest request)
    {
        var fee = new Fee
        {
            PlayerId = request.PlayerId,
            FeeType = request.FeeType,
            Amount = request.Amount,
            PaidAmount = 0,
            Status = PaymentStatus.Pending,
            DueDate = request.DueDate,
            TournamentId = request.TournamentId,
            Notes = request.Notes
        };

        db.Fees.Add(fee);
        await db.SaveChangesAsync();

        await db.Entry(fee).Reference(f => f.Player).LoadAsync();
        if (fee.TournamentId.HasValue)
            await db.Entry(fee).Reference(f => f.Tournament).LoadAsync();

        return MapToResponse(fee);
    }

    public async Task<FeeResponse?> RecordPaymentAsync(RecordPaymentRequest request)
    {
        var fee = await db.Fees
            .Include(f => f.Player)
            .Include(f => f.Tournament)
            .FirstOrDefaultAsync(f => f.Id == request.FeeId);

        if (fee == null) return null;

        fee.PaidAmount += request.PaidAmount;
        fee.PaidDate = request.PaidDate;

        if (request.ReceiptNumber != null) fee.ReceiptNumber = request.ReceiptNumber;

        fee.Status = fee.PaidAmount >= fee.Amount
            ? PaymentStatus.Paid
            : fee.PaidAmount > 0
                ? PaymentStatus.Partial
                : PaymentStatus.Pending;

        await db.SaveChangesAsync();
        return MapToResponse(fee);
    }

    public async Task<FeeSummaryResponse> GetSummaryAsync()
    {
        var fees = await db.Fees.ToListAsync();
        return new FeeSummaryResponse
        {
            TotalCollected = fees.Sum(f => f.PaidAmount),
            TotalPending = fees.Where(f => f.Status == PaymentStatus.Pending).Sum(f => f.Amount - f.PaidAmount),
            TotalOverdue = fees.Where(f => f.Status == PaymentStatus.Overdue).Sum(f => f.Amount - f.PaidAmount),
            PendingCount = fees.Count(f => f.Status == PaymentStatus.Pending),
            OverdueCount = fees.Count(f => f.Status == PaymentStatus.Overdue)
        };
    }

    public Task<byte[]> GenerateReceiptAsync(int feeId) =>
        Task.FromResult(Array.Empty<byte>()); // Implemented in ReportService

    private static FeeResponse MapToResponse(Fee f) => new()
    {
        Id = f.Id,
        PlayerId = f.PlayerId,
        PlayerName = f.Player?.FullName ?? string.Empty,
        FeeType = f.FeeType.ToString(),
        Amount = f.Amount,
        PaidAmount = f.PaidAmount,
        BalanceAmount = f.Amount - f.PaidAmount,
        Status = f.Status.ToString(),
        DueDate = f.DueDate,
        PaidDate = f.PaidDate,
        ReceiptNumber = f.ReceiptNumber,
        Notes = f.Notes,
        TournamentName = f.Tournament?.Name
    };
}
