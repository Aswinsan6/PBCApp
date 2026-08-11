namespace PBCApp.DTOs;

// ── Auth ──────────────────────────────────────────────────────────────────────

public record LoginRequest(string Email, string Password);

public record RegisterRequest(
    string FullName,
    string Email,
    string Password,
    string Role,
    int? PlayerId);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTime Expiry,
    string UserId,
    string FullName,
    string Email,
    string Role);

public record RefreshTokenRequest(string AccessToken, string RefreshToken);

public record ForgotPasswordRequest(string Email);

public record ResetPasswordRequest(string Email, string Otp, string NewPassword);

public record ChangePasswordRequest(string CurrentPassword, string NewPassword);

public record PlayerSelfRegisterRequest(string FullName, string Email, string Password);
