using System;
using System.Linq;
using AcademicPortal.API.Models;

namespace AcademicPortal.API.Data
{
    public static class DbSeeder
    {
        public static void Seed(AcademicPortalDbContext context)
        {
            if (context.Users.Any()) return;

            var prof = new User
            {
                FullName = "Dr. Mihai Vasilescu",
                Email = "m.vasilescu@ace.ucv.ro",
                PasswordHash = "demo123",
                Role = UserRole.Professor,
                StudyGroup = "Faculty"
            };
            var admin = new User
            {
                FullName = "Laura Nistor",
                Email = "admin@ace.ucv.ro",
                PasswordHash = "demo123",
                Role = UserRole.Administrator,
                StudyGroup = "Secretariat"
            };
            var student1 = new User
            {
                FullName = "Elena Popescu",
                Email = "elena.popescu@student.ucv.ro",
                PasswordHash = "demo123",
                Role = UserRole.Student,
                StudyGroup = "CEN 4.S2 B"
            };
            var student2 = new User
            {
                FullName = "Radu Ionescu",
                Email = "radu.ionescu@student.ucv.ro",
                PasswordHash = "demo123",
                Role = UserRole.Student,
                StudyGroup = "CEN 4.S2 B"
            };

            context.Users.AddRange(prof, admin, student1, student2);

            var course = new Course
            {
                CourseCode = "CEN-401",
                CourseName = "Project III – Tools for Program Development",
                Description = "Git traceability, Docker, CI/CD, and full-stack software engineering.",
                ProfessorId = prof.Id,
                AcademicYear = "2026-2027"
            };
            context.Courses.Add(course);

            var lab2 = new LabModule
            {
                CourseId = course.Id,
                LabNumber = 2,
                Title = "Relational ERD & ASP.NET Core 8 Web API",
                Description = "PostgreSQL schema, EF Core migrations, and JWT endpoints."
            };
            context.LabModules.Add(lab2);

            var asg = new Assignment
            {
                LabModuleId = lab2.Id,
                Title = "Report 2 – Minimal Design & Functional Prototype",
                MaxScore = 10.0m,
                Deadline = new DateTime(2026, 12, 8, 23, 59, 0, DateTimeKind.Utc)
            };
            context.Assignments.Add(asg);

            context.SaveChanges();
        }
    }
}
