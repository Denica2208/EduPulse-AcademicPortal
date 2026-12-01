using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using AcademicPortal.API.Models;

namespace AcademicPortal.API.Services
{
    public class GradingService
    {
        public const long MaxArchiveBytes = 25 * 1024 * 1024;
        private static readonly string[] AllowedExtensions = { ".zip", ".rar" };

        public (bool IsValid, string? Error) ValidateArchiveUpload(string fileName, long fileSizeBytes)
        {
            if (string.IsNullOrWhiteSpace(fileName) || fileSizeBytes <= 0)
                return (false, "No file was uploaded.");

            var ext = System.IO.Path.GetExtension(fileName).ToLowerInvariant();
            if (!AllowedExtensions.Contains(ext))
                return (false, "Only .zip and .rar archives are allowed.");

            if (fileSizeBytes > MaxArchiveBytes)
                return (false, "Maximum file size is 25 MB.");

            return (true, null);
        }

        public decimal ComputeWeightedScore(decimal codeQuality, decimal functionality, decimal documentation, bool isLate)
        {
            var raw = (codeQuality * 0.30m) + (functionality * 0.50m) + (documentation * 0.20m);
            if (isLate)
                raw = Math.Max(1.0m, raw - 1.0m);

            return Math.Round(Math.Clamp(raw, 1.0m, 10.0m), 2);
        }

        public string ExportGradesToCsv(IEnumerable<Submission> submissions)
        {
            var sb = new StringBuilder();
            sb.AppendLine("StudentName,StudyGroup,SubmittedAt,Status,IsLate,Score,Feedback");

            foreach (var s in submissions)
            {
                var name = EscapeCsv(s.Student?.FullName ?? "Unknown");
                var group = EscapeCsv(s.Student?.StudyGroup ?? "-");
                var score = s.Grade != null ? s.Grade.Score.ToString("0.00") : "Pending";
                var feedback = EscapeCsv(s.Grade?.Feedback ?? "");
                sb.AppendLine($"{name},{group},{s.SubmittedAt:yyyy-MM-dd HH:mm},{s.Status},{s.IsLate},{score},{feedback}");
            }

            return sb.ToString();
        }

        private static string EscapeCsv(string input)
        {
            if (input.Contains(',') || input.Contains('"') || input.Contains('\n'))
                return $"\"{input.Replace("\"", "\"\"")}\"";
            return input;
        }
    }
}
