using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public interface IAuthService
{
    Task<AuthResponse?> LoginAsync(LoginRequest request);
    Task<AuthResponse?> RegisterAsync(RegisterRequest request);
    Task<AuthResponse?> RegisterPlayerAsync(PlayerSelfRegisterRequest request);
    Task<AuthResponse?> RefreshTokenAsync(RefreshTokenRequest request);
    Task<bool> ForgotPasswordAsync(string email);
    Task<bool> ResetPasswordAsync(ResetPasswordRequest request);
    Task<bool> ChangePasswordAsync(string userId, ChangePasswordRequest request);
    Task<bool> RevokeRefreshTokenAsync(string userId);
}

public interface IPlayerService
{
    Task<List<PlayerListResponse>> GetAllAsync();
    Task<PlayerResponse?> GetByIdAsync(int id);
    Task<PlayerResponse> CreateAsync(CreatePlayerRequest request);
    Task<PlayerResponse?> UpdateAsync(int id, UpdatePlayerRequest request);
    Task<bool> DeleteAsync(int id);
    Task<string?> UploadPhotoAsync(int id, IFormFile photo);
}

public interface IAttendanceService
{
    Task MarkAttendanceAsync(MarkAttendanceRequest request, string markedByUserId);
    Task<List<AttendanceResponse>> GetByDateAsync(DateOnly date);
    Task<AttendanceSummaryResponse> GetSummaryAsync(DateOnly date);
    Task<PlayerMonthlyAttendanceResponse> GetPlayerMonthlyAsync(int playerId, int month, int year);
    Task<List<AttendanceSummaryResponse>> GetMonthlyOverviewAsync(int month, int year);
}

public interface IFeeService
{
    Task<List<FeeResponse>> GetAllAsync(int? playerId = null, PaymentStatus? status = null);
    Task<FeeResponse> CreateAsync(CreateFeeRequest request);
    Task<FeeResponse?> RecordPaymentAsync(RecordPaymentRequest request);
    Task<FeeSummaryResponse> GetSummaryAsync();
    Task<byte[]> GenerateReceiptAsync(int feeId);
}

public interface IExpenseService
{
    Task<List<ExpenseResponse>> GetAllAsync(DateOnly? from = null, DateOnly? to = null);
    Task<ExpenseResponse> CreateAsync(CreateExpenseRequest request, string userId);
    Task<ExpenseResponse?> UpdateAsync(int id, UpdateExpenseRequest request);
    Task<bool> DeleteAsync(int id);
    Task<ExpenseResponse> ClaimAsync(ClaimExpenseRequest request, string userId);
    Task<ExpenseResponse?> UpdateClaimStatusAsync(int id, UpdateClaimStatusRequest request, string approverUserId);
    Task<bool> UploadBillAsync(int id, IFormFile bill);
    Task<ExpenseSummaryResponse> GetSummaryAsync(int year);
}

public interface ITournamentService
{
    Task<List<TournamentResponse>> GetAllAsync();
    Task<TournamentResponse?> GetByIdAsync(int id);
    Task<TournamentResponse> CreateAsync(CreateTournamentRequest request);
    Task<TournamentResponse?> UpdateAsync(int id, UpdateTournamentRequest request);
    Task<bool> DeleteAsync(int id);
    Task<FixtureResponse> AddFixtureAsync(CreateFixtureRequest request);
    Task<FixtureResponse?> UpdateFixtureResultAsync(int fixtureId, UpdateFixtureResultRequest request);
    Task<FixtureResponse?> UpdateFixtureAsync(int fixtureId, CreateFixtureRequest request);
    Task<bool> DeleteFixtureAsync(int fixtureId);
    Task<List<FixtureResponse>> GetFixturesByTournamentAsync(int tournamentId);
}

public interface IMatchService
{
    Task<List<MatchResponse>> GetAllAsync();
    Task<MatchResponse?> GetByIdAsync(int id);
    Task<MatchResponse> CreateAsync(CreateMatchRequest request);
    Task<bool> DeleteAsync(int id);
}

public interface IJerseyService
{
    Task<List<JerseyResponse>> GetAllAsync();
    Task<JerseyResponse> CreateAsync(CreateJerseyRequest request);
    Task<JerseyResponse?> AssignAsync(int jerseyId, AssignJerseyRequest request);
    Task<JerseyResponse?> ReturnAsync(int jerseyId, ReturnJerseyRequest request);
    Task<bool> DeleteAsync(int id);
}

public interface IEquipmentService
{
    Task<List<EquipmentResponse>> GetAllAsync();
    Task<EquipmentResponse> CreateAsync(CreateEquipmentRequest request);
    Task<EquipmentResponse?> UpdateAsync(int id, CreateEquipmentRequest request);
    Task<bool> DeleteAsync(int id);
}

public interface ISponsorService
{
    Task<List<SponsorResponse>> GetAllAsync();
    Task<SponsorResponse> CreateAsync(CreateSponsorRequest request, string userId);
    Task<SponsorResponse?> UpdateAsync(int id, CreateSponsorRequest request);
    Task<bool> DeleteAsync(int id);
    Task<string?> UploadLogoAsync(int id, IFormFile logo);
}

public interface IReportService
{
    Task<ReportResponse> GenerateAsync(GenerateReportRequest request, string userId);
    Task<List<ReportResponse>> GetAllAsync();
    Task<(byte[] Data, string ContentType, string FileName)> DownloadAsync(int id);
}

public interface IDashboardService
{
    Task<DashboardResponse> GetDashboardAsync();
}

public interface IGoogleDriveService
{
    Task<string?> UploadFileAsync(string localPath, string fileName, string mimeType, string folderName);
    Task<bool> DeleteFileAsync(string driveFileId);
    Task<string?> GetFileUrlAsync(string driveFileId);
}
