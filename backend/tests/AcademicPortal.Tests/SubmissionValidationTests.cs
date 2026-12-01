using System;
using System.Collections.Generic;
using Xunit;
using AcademicPortal.API.Models;
using AcademicPortal.API.Services;

namespace AcademicPortal.Tests
{
    public class SubmissionValidationTests
    {
        private readonly GradingService _gradingService = new();
        private readonly AttendanceService _attendanceService = new();

        [Fact]
        public void Assignment_LateSubmission_IsFlaggedWhenAfterDeadline()
        {
            var deadline = new DateTime(2026, 11, 27, 23, 59, 0, DateTimeKind.Utc);
            var submittedAt = new DateTime(2026, 11, 28, 0, 15, 0, DateTimeKind.Utc);
            var submission = new Submission { SubmittedAt = submittedAt, IsLate = submittedAt > deadline };
            Assert.True(submission.IsLate);
        }

        [Fact]
        public void Assignment_OnTimeSubmission_IsNotFlaggedLate()
        {
            var deadline = new DateTime(2026, 11, 27, 23, 59, 0, DateTimeKind.Utc);
            var submittedAt = new DateTime(2026, 11, 24, 16, 30, 0, DateTimeKind.Utc);
            var submission = new Submission { SubmittedAt = submittedAt, IsLate = submittedAt > deadline };
            Assert.False(submission.IsLate);
        }

        [Theory]
        [InlineData("Lab3_Solution.zip", 1024 * 512, true)]
        [InlineData("Lab3_Solution.rar", 1024 * 1024, true)]
        [InlineData("Lab3_Solution.exe", 1024, false)]
        [InlineData("Lab3_Solution.zip", 0, false)]
        [InlineData("HugeArchive.zip", 30 * 1024 * 1024, false)]
        public void GradingService_ValidateArchiveUpload_EnforcesExtensionAndSize(string fileName, long size, bool expectedValid)
        {
            var (isValid, _) = _gradingService.ValidateArchiveUpload(fileName, size);
            Assert.Equal(expectedValid, isValid);
        }

        [Fact]
        public void GradingService_ComputeWeightedScore_AppliesLatePenaltyCorrectly()
        {
            var onTimeScore = _gradingService.ComputeWeightedScore(9.0m, 10.0m, 8.0m, isLate: false);
            var lateScore = _gradingService.ComputeWeightedScore(9.0m, 10.0m, 8.0m, isLate: true);

            Assert.Equal(9.30m, onTimeScore);
            Assert.Equal(8.30m, lateScore);
        }

        [Fact]
        public void GradingService_ExportGradesToCsv_ProducesValidCsvRows()
        {
            var submissions = new List<Submission>
            {
                new()
                {
                    Student = new User { FullName = "Elena Popescu", StudyGroup = "CEN 4.S2 B" },
                    SubmittedAt = new DateTime(2026, 11, 24, 16, 30, 0, DateTimeKind.Utc),
                    Status = "Graded",
                    IsLate = false,
                    Grade = new Grade { Score = 10.0m, Feedback = "Clean architecture, great tests" }
                }
            };

            var csv = _gradingService.ExportGradesToCsv(submissions);
            Assert.Contains("StudentName,StudyGroup,SubmittedAt,Status,IsLate,Score,Feedback", csv);
            Assert.Contains("Elena Popescu,CEN 4.S2 B", csv);
            Assert.Contains("\"Clean architecture, great tests\"", csv);
        }

        [Fact]
        public void AttendanceService_ComputeSummary_EligibleWhenAtOrAbove75Percent()
        {
            var records = new List<AttendanceRecord>
            {
                new() { Status = AttendanceStatus.Present },
                new() { Status = AttendanceStatus.Present },
                new() { Status = AttendanceStatus.Recovered },
                new() { Status = AttendanceStatus.Absent }
            };

            var summary = _attendanceService.ComputeSummary(records);
            Assert.Equal(75.0, summary.AttendancePercentage);
            Assert.True(summary.IsEligibleForExam);
        }

        [Fact]
        public void AttendanceService_ComputeSummary_NotEligibleWhenBelow75Percent()
        {
            var records = new List<AttendanceRecord>
            {
                new() { Status = AttendanceStatus.Present },
                new() { Status = AttendanceStatus.Absent },
                new() { Status = AttendanceStatus.Absent },
                new() { Status = AttendanceStatus.Present }
            };

            var summary = _attendanceService.ComputeSummary(records);
            Assert.Equal(50.0, summary.AttendancePercentage);
            Assert.False(summary.IsEligibleForExam);
        }

        [Fact]
        public void CodeAnalyzerService_RunSmokeTest_ReturnsDeterministicReportAndLogs()
        {
            var analyzer = new CodeAnalyzerService();
            var report1 = analyzer.RunSmokeTestAndSimilarity("EduPulse_Prototype.zip", isLate: false);
            var report2 = analyzer.RunSmokeTestAndSimilarity("EduPulse_Prototype.zip", isLate: false);

            Assert.Equal(report1.SimilarityPercent, report2.SimilarityPercent);
            Assert.Equal(12, report1.TestsTotal);
            Assert.NotEmpty(report1.ConsoleLog);
            Assert.InRange(report1.SimilarityPercent, 0.0, 100.0);
        }
    }
}
