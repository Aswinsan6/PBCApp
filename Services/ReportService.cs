using ClosedXML.Excel;
using iText.IO.Font.Constants;
using iText.Kernel.Font;
using iText.Kernel.Pdf;
using iText.Layout;
using iText.Layout.Element;
using iText.Layout.Properties;
using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class ReportService(
    ApplicationDbContext db,
    IWebHostEnvironment env,
    IGoogleDriveService driveService) : IReportService
{
    public async Task<List<ReportResponse>> GetAllAsync() =>
        await db.Reports
            .Include(r => r.GeneratedBy)
            .OrderByDescending(r => r.GeneratedAt)
            .Select(r => new ReportResponse
            {
                Id = r.Id,
                Title = r.Title,
                Type = r.Type.ToString(),
                FromDate = r.FromDate,
                ToDate = r.ToDate,
                Format = r.Format,
                DownloadUrl = r.FilePath != null ? $"/uploads/reports/{r.Id}/{r.FilePath}" : null,
                GeneratedByName = r.GeneratedBy != null ? r.GeneratedBy.FullName : null,
                GeneratedAt = r.GeneratedAt
            }).ToListAsync();

    public async Task<ReportResponse> GenerateAsync(GenerateReportRequest request, string userId)
    {
        if (!Enum.TryParse<ReportType>(request.Type, true, out var reportType))
            throw new ArgumentException($"Unknown report type: {request.Type}");

        var title = $"{reportType} Report ({request.FromDate:dd MMM yyyy} - {request.ToDate:dd MMM yyyy})";
        var report = new Report
        {
            Title = title,
            Type = reportType,
            FromDate = request.FromDate,
            ToDate = request.ToDate,
            Format = request.Format.ToLower(),
            GeneratedByUserId = userId
        };

        db.Reports.Add(report);
        await db.SaveChangesAsync();

        var folder = Path.Combine(env.WebRootPath, "uploads", "reports", report.Id.ToString());
        Directory.CreateDirectory(folder);

        byte[] fileBytes;
        string fileName;
        string mimeType;

        if (request.Format.Equals("excel", StringComparison.OrdinalIgnoreCase))
        {
            fileBytes = await GenerateExcelAsync(reportType, request.FromDate, request.ToDate);
            fileName = $"{reportType}_{DateTime.Now:yyyyMMddHHmm}.xlsx";
            mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        }
        else
        {
            fileBytes = await GeneratePdfAsync(title, reportType, request.FromDate, request.ToDate);
            fileName = $"{reportType}_{DateTime.Now:yyyyMMddHHmm}.pdf";
            mimeType = "application/pdf";
        }

        var filePath = Path.Combine(folder, fileName);
        await File.WriteAllBytesAsync(filePath, fileBytes);

        report.FilePath = fileName;
        var driveId = await driveService.UploadFileAsync(filePath, fileName, mimeType, "Reports");
        report.DriveFileId = driveId;

        await db.SaveChangesAsync();

        return new ReportResponse
        {
            Id = report.Id,
            Title = report.Title,
            Type = report.Type.ToString(),
            FromDate = report.FromDate,
            ToDate = report.ToDate,
            Format = report.Format,
            DownloadUrl = $"/uploads/reports/{report.Id}/{fileName}",
            GeneratedAt = report.GeneratedAt
        };
    }

    public async Task<(byte[] Data, string ContentType, string FileName)> DownloadAsync(int id)
    {
        var report = await db.Reports.FindAsync(id);
        if (report?.FilePath == null) return ([], "application/octet-stream", "report");

        var filePath = Path.Combine(env.WebRootPath, "uploads", "reports", id.ToString(), report.FilePath);
        if (!File.Exists(filePath)) return ([], "application/octet-stream", "report");

        var bytes = await File.ReadAllBytesAsync(filePath);
        var mime = report.Format == "excel"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : "application/pdf";
        return (bytes, mime, report.FilePath);
    }

    private async Task<byte[]> GenerateExcelAsync(ReportType type, DateOnly from, DateOnly to)
    {
        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add(type.ToString());

        ws.Cell(1, 1).Value = $"Pollachi Basketball Club – {type} Report";
        ws.Cell(2, 1).Value = $"Period: {from:dd MMM yyyy} to {to:dd MMM yyyy}";
        ws.Cell(3, 1).Value = $"Generated: {DateTime.Now:dd MMM yyyy HH:mm}";

        int row = 5;
        switch (type)
        {
            case ReportType.Player:
                ws.Cell(row, 1).Value = "Jersey#"; ws.Cell(row, 2).Value = "Name";
                ws.Cell(row, 3).Value = "Position"; ws.Cell(row, 4).Value = "Status";
                ws.Cell(row, 5).Value = "Mobile"; ws.Cell(row, 6).Value = "Joining Date";
                row++;
                var players = await db.Players.OrderBy(p => p.JerseyNumber).ToListAsync();
                foreach (var p in players)
                {
                    ws.Cell(row, 1).Value = p.JerseyNumber;
                    ws.Cell(row, 2).Value = p.FullName;
                    ws.Cell(row, 3).Value = p.Position.ToString();
                    ws.Cell(row, 4).Value = p.Status.ToString();
                    ws.Cell(row, 5).Value = p.Mobile;
                    ws.Cell(row, 6).Value = p.JoiningDate.ToShortDateString();
                    row++;
                }
                break;

            case ReportType.Fee:
                ws.Cell(row, 1).Value = "Player"; ws.Cell(row, 2).Value = "Fee Type";
                ws.Cell(row, 3).Value = "Amount"; ws.Cell(row, 4).Value = "Paid";
                ws.Cell(row, 5).Value = "Balance"; ws.Cell(row, 6).Value = "Status";
                ws.Cell(row, 7).Value = "Due Date";
                row++;
                var fees = await db.Fees.Include(f => f.Player)
                    .Where(f => f.DueDate >= from && f.DueDate <= to).ToListAsync();
                foreach (var f in fees)
                {
                    ws.Cell(row, 1).Value = f.Player.FullName;
                    ws.Cell(row, 2).Value = f.FeeType.ToString();
                    ws.Cell(row, 3).Value = f.Amount;
                    ws.Cell(row, 4).Value = f.PaidAmount;
                    ws.Cell(row, 5).Value = f.Amount - f.PaidAmount;
                    ws.Cell(row, 6).Value = f.Status.ToString();
                    ws.Cell(row, 7).Value = f.DueDate.ToString("dd MMM yyyy");
                    row++;
                }
                break;

            case ReportType.Expense:
                ws.Cell(row, 1).Value = "Date"; ws.Cell(row, 2).Value = "Category";
                ws.Cell(row, 3).Value = "Description"; ws.Cell(row, 4).Value = "Amount";
                row++;
                var expenses = await db.Expenses
                    .Where(e => e.Date >= from && e.Date <= to)
                    .OrderBy(e => e.Date).ToListAsync();
                foreach (var e in expenses)
                {
                    ws.Cell(row, 1).Value = e.Date.ToString("dd MMM yyyy");
                    ws.Cell(row, 2).Value = e.Category.ToString();
                    ws.Cell(row, 3).Value = e.Description;
                    ws.Cell(row, 4).Value = e.Amount;
                    row++;
                }
                ws.Cell(row, 3).Value = "Total";
                ws.Cell(row, 4).Value = expenses.Sum(e => e.Amount);
                break;

            default:
                ws.Cell(row, 1).Value = "No data available for this report type in Excel format.";
                break;
        }

        ws.Columns().AdjustToContents();
        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    private async Task<byte[]> GeneratePdfAsync(string title, ReportType type, DateOnly from, DateOnly to)
    {
        using var ms = new MemoryStream();
        var writer = new PdfWriter(ms);
        var pdf = new PdfDocument(writer);
        var document = new Document(pdf);

        var boldFont = PdfFontFactory.CreateFont(StandardFonts.HELVETICA_BOLD);
        document.Add(new Paragraph("Pollachi Basketball Club").SetFont(boldFont).SetFontSize(18));
        document.Add(new Paragraph(title).SetFontSize(14));
        document.Add(new Paragraph($"Period: {from:dd MMM yyyy} – {to:dd MMM yyyy}").SetFontSize(10));
        document.Add(new Paragraph($"Generated: {DateTime.Now:dd MMM yyyy HH:mm}").SetFontSize(10));
        document.Add(new Paragraph("\n"));

        switch (type)
        {
            case ReportType.Attendance:
                var attendance = await db.Attendances
                    .Include(a => a.Player)
                    .Where(a => a.Date >= from && a.Date <= to)
                    .OrderBy(a => a.Date).ThenBy(a => a.Player.FullName)
                    .ToListAsync();

                var table = new Table(4).UseAllAvailableWidth();
                table.AddHeaderCell("Date"); table.AddHeaderCell("Player");
                table.AddHeaderCell("Jersey #"); table.AddHeaderCell("Status");
                foreach (var a in attendance)
                {
                    table.AddCell(a.Date.ToString("dd MMM yyyy"));
                    table.AddCell(a.Player.FullName);
                    table.AddCell(a.Player.JerseyNumber.ToString());
                    table.AddCell(a.Status.ToString());
                }
                document.Add(table);
                break;

            case ReportType.Expense:
                var expenses = await db.Expenses
                    .Where(e => e.Date >= from && e.Date <= to)
                    .OrderBy(e => e.Date).ToListAsync();

                var expTable = new Table(4).UseAllAvailableWidth();
                expTable.AddHeaderCell("Date"); expTable.AddHeaderCell("Category");
                expTable.AddHeaderCell("Description"); expTable.AddHeaderCell("Amount (₹)");
                foreach (var e in expenses)
                {
                    expTable.AddCell(e.Date.ToString("dd MMM yyyy"));
                    expTable.AddCell(e.Category.ToString());
                    expTable.AddCell(e.Description);
                    expTable.AddCell(e.Amount.ToString("N2"));
                }
                document.Add(expTable);
                document.Add(new Paragraph($"\nTotal: Rs.{expenses.Sum(e => e.Amount):N2}").SetFont(boldFont));
                break;

            default:
                document.Add(new Paragraph("Report data generated successfully."));
                break;
        }

        document.Close();
        return ms.ToArray();
    }
}
