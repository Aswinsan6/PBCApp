using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PBCApp.Models;

namespace PBCApp.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
    : IdentityDbContext<ApplicationUser>(options)
{
    public DbSet<Player> Players => Set<Player>();
    public DbSet<PlayerStatistic> PlayerStatistics => Set<PlayerStatistic>();
    public DbSet<Attendance> Attendances => Set<Attendance>();
    public DbSet<Fee> Fees => Set<Fee>();
    public DbSet<Expense> Expenses => Set<Expense>();
    public DbSet<ExpenseBill> ExpenseBills => Set<ExpenseBill>();
    public DbSet<Tournament> Tournaments => Set<Tournament>();
    public DbSet<TournamentFixture> TournamentFixtures => Set<TournamentFixture>();
    public DbSet<Match> Matches => Set<Match>();
    public DbSet<MatchStatistic> MatchStatistics => Set<MatchStatistic>();
    public DbSet<Jersey> Jerseys => Set<Jersey>();
    public DbSet<Equipment> Equipments => Set<Equipment>();
    public DbSet<Sponsor> Sponsors => Set<Sponsor>();
    public DbSet<Report> Reports => Set<Report>();
    public DbSet<DriveBackup> DriveBackups => Set<DriveBackup>();
    public DbSet<GalleryPhoto> GalleryPhotos => Set<GalleryPhoto>();
    public DbSet<DocumentFile> DocumentFiles => Set<DocumentFile>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Player
        builder.Entity<Player>(e =>
        {
            e.HasIndex(p => p.JerseyNumber).IsUnique();
            e.HasIndex(p => p.Mobile);
            e.Property(p => p.FullName).HasMaxLength(100);
            e.Ignore(p => p.Age);
        });

        // PlayerStatistic – one-to-one with Player
        builder.Entity<PlayerStatistic>(e =>
        {
            e.HasOne(ps => ps.Player)
             .WithOne(p => p.Statistics)
             .HasForeignKey<PlayerStatistic>(ps => ps.PlayerId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // Attendance – composite unique on (PlayerId, Date)
        builder.Entity<Attendance>(e =>
        {
            e.HasIndex(a => new { a.PlayerId, a.Date }).IsUnique();
            e.HasOne(a => a.Player)
             .WithMany(p => p.Attendances)
             .HasForeignKey(a => a.PlayerId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(a => a.MarkedBy)
             .WithMany()
             .HasForeignKey(a => a.MarkedByUserId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // Fee
        builder.Entity<Fee>(e =>
        {
            e.HasOne(f => f.Player)
             .WithMany(p => p.Fees)
             .HasForeignKey(f => f.PlayerId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(f => f.Tournament)
             .WithMany(t => t.Fees)
             .HasForeignKey(f => f.TournamentId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // Expense
        builder.Entity<Expense>(e =>
        {
            e.HasOne(ex => ex.Tournament)
             .WithMany(t => t.Expenses)
             .HasForeignKey(ex => ex.TournamentId)
             .OnDelete(DeleteBehavior.SetNull);
            e.HasOne(ex => ex.CreatedBy)
             .WithMany()
             .HasForeignKey(ex => ex.CreatedByUserId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // TournamentFixture
        builder.Entity<TournamentFixture>(e =>
        {
            e.HasOne(tf => tf.Tournament)
             .WithMany(t => t.Fixtures)
             .HasForeignKey(tf => tf.TournamentId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(tf => tf.Match)
             .WithMany()
             .HasForeignKey(tf => tf.MatchId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // Match
        builder.Entity<Match>(e =>
        {
            e.Ignore(m => m.FinalScore);
            e.Ignore(m => m.OpponentFinalScore);
            e.HasOne(m => m.MvpPlayer)
             .WithMany()
             .HasForeignKey(m => m.MvpPlayerId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // MatchStatistic
        builder.Entity<MatchStatistic>(e =>
        {
            e.HasIndex(ms => new { ms.MatchId, ms.PlayerId }).IsUnique();
            e.Ignore(ms => ms.FieldGoalPercentage);
            e.Ignore(ms => ms.ThreePointPercentage);
            e.Ignore(ms => ms.FreeThrowPercentage);
            e.HasOne(ms => ms.Match)
             .WithMany(m => m.PlayerStatistics)
             .HasForeignKey(ms => ms.MatchId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(ms => ms.Player)
             .WithMany(p => p.MatchStatistics)
             .HasForeignKey(ms => ms.PlayerId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // Jersey
        builder.Entity<Jersey>(e =>
        {
            e.Ignore(j => j.IsAvailable);
            e.HasOne(j => j.AssignedToPlayer)
             .WithMany(p => p.Jerseys)
             .HasForeignKey(j => j.AssignedToPlayerId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // Report
        builder.Entity<Report>(e =>
        {
            e.HasOne(r => r.GeneratedBy)
             .WithMany()
             .HasForeignKey(r => r.GeneratedByUserId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // Gallery photo
        builder.Entity<GalleryPhoto>(e =>
        {
            e.HasIndex(p => p.UploadedAt);
            e.HasOne(p => p.Tournament)
             .WithMany()
             .HasForeignKey(p => p.TournamentId)
             .OnDelete(DeleteBehavior.SetNull);
            e.HasOne(p => p.UploadedBy)
             .WithMany()
             .HasForeignKey(p => p.UploadedByUserId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // Document file
        builder.Entity<DocumentFile>(e =>
        {
            e.HasIndex(d => d.UploadedAt);
            e.HasOne(d => d.UploadedBy)
             .WithMany()
             .HasForeignKey(d => d.UploadedByUserId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // ApplicationUser → Player (optional FK)
        builder.Entity<ApplicationUser>(e =>
        {
            e.HasOne(u => u.Player)
             .WithMany()
             .HasForeignKey(u => u.PlayerId)
             .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
