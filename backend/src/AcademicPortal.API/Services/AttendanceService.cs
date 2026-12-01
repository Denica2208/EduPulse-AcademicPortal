using System;
using System.Collections.Generic;
using System.Linq;
using AcademicPortal.API.Models;

namespace AcademicPortal.API.Services
{
    public class AttendanceSummary
    {
        public int TotalSessions { get; set; }
        public int PresentCount { get; set; }
        public int RecoveredCount { get; set; }
        public int AbsentCount { get; set; }
        public double AttendancePercentage { get; set; }
        public bool IsEligibleForExam { get; set; }
    }

    public class AttendanceService
    {
        public const double MinimumExamEligibilityPercentage = 75.0;

        public AttendanceSummary ComputeSummary(IEnumerable<AttendanceRecord> records)
        {
            var list = records.ToList();
            var total = list.Count;
            if (total == 0)
            {
                return new AttendanceSummary
                {
                    TotalSessions = 0,
                    AttendancePercentage = 100.0,
                    IsEligibleForExam = true
                };
            }

            var present = list.Count(r => r.Status == AttendanceStatus.Present);
            var recovered = list.Count(r => r.Status == AttendanceStatus.Recovered);
            var absent = list.Count(r => r.Status == AttendanceStatus.Absent);
            var credited = present + recovered;
            var pct = Math.Round((double)credited / total * 100.0, 2);

            return new AttendanceSummary
            {
                TotalSessions = total,
                PresentCount = present,
                RecoveredCount = recovered,
                AbsentCount = absent,
                AttendancePercentage = pct,
                IsEligibleForExam = pct >= MinimumExamEligibilityPercentage
            };
        }
    }
}
