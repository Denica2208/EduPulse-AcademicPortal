using System;
using System.IO;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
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
    public class SubmissionsController : ControllerBase
    {
        private readonly AcademicPortalDbContext _context;
        private readonly IWebHostEnvironment _env;
        private readonly GradingService _gradingService;

        public SubmissionsController(AcademicPortalDbContext context, IWebHostEnvironment env, GradingService gradingService)
        {
            _context = context;
            _env = env;
            _gradingService = gradingService;
        }

        [HttpPost("upload/{assignmentId:guid}")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> UploadSolution(Guid assignmentId, [FromForm] IFormFile file)
        {
            var validation = _gradingService.ValidateArchiveUpload(file?.FileName ?? "", file?.Length ?? 0);
            if (!validation.IsValid)
                return BadRequest(validation.Error);

            var assignment = await _context.Assignments.FindAsync(assignmentId);
            if (assignment == null)
                return NotFound("Assignment not found.");

            var studentIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(studentIdStr, out var studentId))
                return Unauthorized();

            var extension = Path.GetExtension(file!.FileName).ToLowerInvariant();
            var uploadsFolder = Path.Combine(_env.ContentRootPath, "uploads", "submissions");
            Directory.CreateDirectory(uploadsFolder);

            var uniqueFileName = $"{assignmentId}_{studentId}_{Guid.NewGuid()}{extension}";
            var fullPath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var now = DateTime.UtcNow;
            var isLate = now > assignment.Deadline;

            var existingSubmission = await _context.Submissions
                .FirstOrDefaultAsync(s => s.AssignmentId == assignmentId && s.StudentId == studentId);

            if (existingSubmission != null)
            {
                existingSubmission.OriginalFileName = file.FileName;
                existingSubmission.StoredFilePath = fullPath;
                existingSubmission.FileSizeBytes = file.Length;
                existingSubmission.SubmittedAt = now;
                existingSubmission.IsLate = isLate;
                existingSubmission.Status = "Resubmitted";
            }
            else
            {
                _context.Submissions.Add(new Submission
                {
                    AssignmentId = assignmentId,
                    StudentId = studentId,
                    OriginalFileName = file.FileName,
                    StoredFilePath = fullPath,
                    FileSizeBytes = file.Length,
                    SubmittedAt = now,
                    IsLate = isLate,
                    Status = "Submitted"
                });
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Solution successfully uploaded.", isLate, submittedAt = now });
        }

        [HttpPost("{submissionId:guid}/grade")]
        [Authorize(Roles = "Professor")]
        public async Task<IActionResult> GradeSubmission(Guid submissionId, [FromBody] GradeDto dto)
        {
            var submission = await _context.Submissions
                .Include(s => s.Grade)
                .FirstOrDefaultAsync(s => s.Id == submissionId);

            if (submission == null)
                return NotFound("Submission not found.");

            if (dto.Score < 1.0m || dto.Score > 10.0m)
                return BadRequest("Score must be between 1.0 and 10.0.");

            var professorIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(professorIdStr, out var profId))
                return Unauthorized();

            if (submission.Grade != null)
            {
                submission.Grade.Score = dto.Score;
                submission.Grade.CodeQualityScore = dto.CodeQualityScore;
                submission.Grade.FunctionalityScore = dto.FunctionalityScore;
                submission.Grade.DocumentationScore = dto.DocumentationScore;
                submission.Grade.Feedback = dto.Feedback;
                submission.Grade.GradedAt = DateTime.UtcNow;
                submission.Grade.GradedById = profId;
            }
            else
            {
                _context.Grades.Add(new Grade
                {
                    SubmissionId = submissionId,
                    GradedById = profId,
                    Score = dto.Score,
                    CodeQualityScore = dto.CodeQualityScore,
                    FunctionalityScore = dto.FunctionalityScore,
                    DocumentationScore = dto.DocumentationScore,
                    Feedback = dto.Feedback,
                    GradedAt = DateTime.UtcNow
                });
            }

            submission.Status = "Graded";
            await _context.SaveChangesAsync();

            return Ok(new { message = "Grade successfully saved.", score = dto.Score });
        }

        [HttpGet("assignment/{assignmentId:guid}/export-csv")]
        [Authorize(Roles = "Professor")]
        public async Task<IActionResult> ExportGradesCsv(Guid assignmentId)
        {
            var submissions = await _context.Submissions
                .Where(s => s.AssignmentId == assignmentId)
                .Include(s => s.Student)
                .Include(s => s.Grade)
                .OrderBy(s => s.Student!.FullName)
                .ToListAsync();

            var csv = _gradingService.ExportGradesToCsv(submissions);
            return File(Encoding.UTF8.GetBytes(csv), "text/csv", $"grades_{assignmentId}.csv");
        }
    }

    public record GradeDto(decimal Score, decimal CodeQualityScore, decimal FunctionalityScore, decimal DocumentationScore, string Feedback);
}
