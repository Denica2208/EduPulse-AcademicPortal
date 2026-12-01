using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AcademicPortal.API.Data;
using AcademicPortal.API.Models;
using AcademicPortal.API.Services;

namespace AcademicPortal.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AttendanceController : ControllerBase
    {
        private readonly AcademicPortalDbContext _context;
        private readonly AttendanceService _attendanceService;

        public AttendanceController(AcademicPortalDbContext context, AttendanceService attendanceService)
        {
            _context = context;
            _attendanceService = attendanceService;
        }

        [HttpGet("student/{studentId:guid}/summary")]
        public async Task<IActionResult> GetStudentSummary(Guid studentId)
        {
            var records = await _context.AttendanceRecords
                .Where(a => a.StudentId == studentId)
                .Include(a => a.LabModule)
                .ToListAsync();

            var summary = _attendanceService.ComputeSummary(records);
            return Ok(new { summary, records });
        }

        [HttpPost("record")]
        [Authorize(Roles = "Professor")]
        public async Task<IActionResult> RecordAttendance([FromBody] RecordAttendanceDto dto)
        {
            var existing = await _context.AttendanceRecords
                .FirstOrDefaultAsync(a => a.StudentId == dto.StudentId && a.LabModuleId == dto.LabModuleId);

            if (existing != null)
            {
                existing.Status = dto.Status;
                existing.RecoveryNotes = dto.RecoveryNotes;
                existing.RecordedAt = DateTime.UtcNow;
            }
            else
            {
                _context.AttendanceRecords.Add(new AttendanceRecord
                {
                    StudentId = dto.StudentId,
                    LabModuleId = dto.LabModuleId,
                    Status = dto.Status,
                    RecoveryNotes = dto.RecoveryNotes
                });
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Attendance record saved." });
        }
    }

    public record RecordAttendanceDto(Guid StudentId, Guid LabModuleId, AttendanceStatus Status, string? RecoveryNotes);
}
