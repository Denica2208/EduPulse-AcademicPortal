using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AcademicPortal.API.Data;
using AcademicPortal.API.Services;

namespace AcademicPortal.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        private readonly AcademicPortalDbContext _context;
        private readonly CodeAnalyzerService _analyzer;

        public HealthController(AcademicPortalDbContext context, CodeAnalyzerService analyzer)
        {
            _context = context;
            _analyzer = analyzer;
        }

        [HttpGet]
        public async Task<IActionResult> GetHealth()
        {
            var usersCount = await _context.Users.CountAsync();
            var coursesCount = await _context.Courses.CountAsync();
            var assignmentsCount = await _context.Assignments.CountAsync();

            return Ok(new
            {
                status = "Healthy",
                service = "EduPulse ASP.NET Core 8 Web API",
                version = "3.0.0",
                databaseProvider = _context.Database.ProviderName,
                metrics = new { usersCount, coursesCount, assignmentsCount },
                serverTimeUtc = DateTime.UtcNow
            });
        }

        [HttpPost("analyze")]
        public IActionResult AnalyzeSubmission([FromBody] AnalyzeRequest request)
        {
            var report = _analyzer.RunSmokeTestAndSimilarity(request.FileName, request.IsLate);
            return Ok(report);
        }
    }

    public record AnalyzeRequest(string FileName, bool IsLate);
}
