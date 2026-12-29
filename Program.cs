using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Npgsql.EntityFrameworkCore.PostgreSQL;
using PBCApp.Data;
using PBCApp.Middleware;
using PBCApp.Models;
using PBCApp.Services;
using Serilog;

// ── Serilog ────────────────────────────────────────────────────────────────────
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .WriteTo.File("logs/pbc-.log", rollingInterval: RollingInterval.Day)
    .CreateLogger();

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog();

// ── Fix: treat all DateTime as UTC for PostgreSQL/Npgsql ──────────────────────
AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

// ── Database (SQL Server locally, PostgreSQL in production via DATABASE_PROVIDER env) ──
var dbProvider = Environment.GetEnvironmentVariable("DATABASE_PROVIDER") ?? "SqlServer";
var rawConnectionString = Environment.GetEnvironmentVariable("DATABASE_URL")
    ?? builder.Configuration.GetConnectionString("DefaultConnection");

// Convert postgres:// URI to Npgsql ADO.NET format if needed
static string NormalizePostgresConnection(string cs)
{
    if (string.IsNullOrWhiteSpace(cs)) return cs;
    if (cs.StartsWith("postgres://") || cs.StartsWith("postgresql://"))
    {
        var uri = new Uri(cs);
        var userInfo = uri.UserInfo.Split(':');
        var user = userInfo[0];
        var pass = userInfo.Length > 1 ? userInfo[1] : "";
        var host = uri.Host;
        var port = uri.Port > 0 ? uri.Port : 5432;
        var db = uri.AbsolutePath.TrimStart('/');
        return $"Host={host};Port={port};Database={db};Username={user};Password={pass};SSL Mode=Require;Trust Server Certificate=true";
    }
    // Already ADO.NET format — strip SQL Server-only keys Npgsql doesn't understand
    var banned = new[] { "trusted_connection", "trustservercertificate", "multipleactiveresultsets",
                         "initial catalog", "integrated security", "application name", "encrypt" };
    var parts = cs.Split(';', StringSplitOptions.RemoveEmptyEntries);
    var filtered = parts.Where(p =>
    {
        var key = p.Split('=')[0].Trim().ToLowerInvariant();
        return !banned.Any(b => key == b);
    });
    // Ensure SSL for Neon
    var result = string.Join(";", filtered);
    if (!result.Contains("SSL Mode", StringComparison.OrdinalIgnoreCase))
        result += ";SSL Mode=Require;Trust Server Certificate=true";
    return result;
}

var connectionString = dbProvider.Equals("PostgreSQL", StringComparison.OrdinalIgnoreCase)
    ? NormalizePostgresConnection(rawConnectionString)
    : rawConnectionString;

builder.Services.AddDbContext<ApplicationDbContext>(options =>
{
    if (dbProvider.Equals("PostgreSQL", StringComparison.OrdinalIgnoreCase))
        options.UseNpgsql(connectionString, o =>
        {
            o.EnableRetryOnFailure(3, TimeSpan.FromSeconds(5), null);
            o.CommandTimeout(60);
        });
    else
        options.UseSqlServer(connectionString,
            o => o.EnableRetryOnFailure(5, TimeSpan.FromSeconds(10), null));
    options.ConfigureWarnings(w =>
        w.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.RelationalEventId.PendingModelChangesWarning));
});

// ── Identity ───────────────────────────────────────────────────────────────────
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.Password.RequiredLength = 8;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

// ── JWT Authentication ─────────────────────────────────────────────────────────
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"]!;

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddAuthorization();

// ── CORS ───────────────────────────────────────────────────────────────────────
var allowedOrigins = new[]
{
    "http://localhost:4200",
    "https://localhost:4200",
    "https://pollachibbc.netlify.app",
    builder.Configuration["AllowedOrigins"] ?? "",
    Environment.GetEnvironmentVariable("FRONTEND_URL") ?? ""
}.Where(o => !string.IsNullOrEmpty(o)).ToArray();

builder.Services.AddCors(options =>
{
    options.AddPolicy("PBCPolicy", policy =>
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials());
});

// ── Controllers & JSON ────────────────────────────────────────────────────────
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });

// ── Swagger ────────────────────────────────────────────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "PBC Management System API",
        Version = "v1",
        Description = "Pollachi Basketball Club – Full Club Management REST API"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token. Example: Bearer {token}"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            []
        }
    });
});

// ── Application Services ───────────────────────────────────────────────────────
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IPlayerService, PlayerService>();
builder.Services.AddScoped<IAttendanceService, AttendanceService>();
builder.Services.AddScoped<IFeeService, FeeService>();
builder.Services.AddScoped<IExpenseService, ExpenseService>();
builder.Services.AddScoped<ITournamentService, TournamentService>();
builder.Services.AddScoped<IMatchService, MatchService>();
builder.Services.AddScoped<IJerseyService, JerseyService>();
builder.Services.AddScoped<IEquipmentService, EquipmentService>();
builder.Services.AddScoped<ISponsorService, SponsorService>();
builder.Services.AddScoped<IReportService, ReportService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IGoogleDriveService, GoogleDriveService>();
builder.Services.AddScoped<IGalleryService, GalleryService>();
builder.Services.AddScoped<IDocumentService, DocumentService>();

// ── Build ──────────────────────────────────────────────────────────────────────
var app = builder.Build();

// ── Middleware Pipeline ────────────────────────────────────────────────────────
app.UseMiddleware<GlobalExceptionMiddleware>();

// Swagger available in all environments (secured in prod by auth if needed)
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "PBC API v1");
    c.RoutePrefix = "swagger";
});

// CORS must be BEFORE HttpsRedirection, Authentication, and Authorization
app.UseCors("PBCPolicy");

// Only redirect to HTTPS in production — in dev, Angular calls HTTP directly
if (!app.Environment.IsDevelopment())
    app.UseHttpsRedirection();

app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// ── Ensure Upload Directories ──────────────────────────────────────────────────
var webRoot = app.Services.GetRequiredService<IWebHostEnvironment>().WebRootPath;
if (!string.IsNullOrEmpty(webRoot))
{
    foreach (var dir in new[] { "uploads/players", "uploads/bills", "uploads/reports", "uploads/sponsors" })
        Directory.CreateDirectory(Path.Combine(webRoot, dir));
}

// ── Seed Identity Roles & Database ────────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    // 1. Always run migrations first — creates the DB if it doesn't exist
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    await db.Database.MigrateAsync();

    // 2. Seed roles
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    foreach (var role in Enum.GetNames<UserRole>())
    {
        if (!await roleManager.RoleExistsAsync(role))
            await roleManager.CreateAsync(new IdentityRole(role));
    }

    // 3. Seed default admin account
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
    const string adminEmail = "admin@pbc.com";
    if (await userManager.FindByEmailAsync(adminEmail) == null)
    {
        var adminUser = new ApplicationUser
        {
            FullName = "PBC Administrator",
            Email = adminEmail,
            UserName = adminEmail,
            Role = UserRole.Admin,
            IsActive = true
        };
        var result = await userManager.CreateAsync(adminUser, "Admin@1234");
        if (result.Succeeded)
            await userManager.AddToRoleAsync(adminUser, UserRole.Admin.ToString());
    }
}

app.Run();
