using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PBCApp.Data.Migrations
{
    /// <summary>
    /// One-time data migration: every expense that is not yet tied to a tournament is
    /// assigned to the latest tournament (preferring one named "Freedom Trophy").
    /// No schema change, so the model snapshot is unchanged.
    /// </summary>
    [DbContext(typeof(ApplicationDbContext))]
    [Migration("20260813000000_AssignExistingExpensesToLastTournament")]
    public partial class AssignExistingExpensesToLastTournament : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            if (ActiveProvider.Contains("Npgsql"))
            {
                migrationBuilder.Sql("""
                    UPDATE "Expenses"
                    SET "TournamentId" = COALESCE(
                        (SELECT "Id" FROM "Tournaments" WHERE "Name" ILIKE '%freedom trophy%' ORDER BY "StartDate" DESC, "Id" DESC LIMIT 1),
                        (SELECT "Id" FROM "Tournaments" ORDER BY "StartDate" DESC, "Id" DESC LIMIT 1))
                    WHERE "TournamentId" IS NULL;
                    """);
            }
            else
            {
                migrationBuilder.Sql("""
                    UPDATE [Expenses]
                    SET [TournamentId] = COALESCE(
                        (SELECT TOP 1 [Id] FROM [Tournaments] WHERE [Name] LIKE '%freedom trophy%' ORDER BY [StartDate] DESC, [Id] DESC),
                        (SELECT TOP 1 [Id] FROM [Tournaments] ORDER BY [StartDate] DESC, [Id] DESC))
                    WHERE [TournamentId] IS NULL;
                    """);
            }
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Not reversible: the original (unassigned) state is not recorded.
        }
    }
}
