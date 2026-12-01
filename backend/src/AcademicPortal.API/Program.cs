using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using AcademicPortal.API.Data;
using AcademicPortal.API.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddScoped<GradingService>();
builder.Services.AddScoped<AttendanceService>();
builder.Services.AddScoped<CodeAnalyzerService>();

var useInMemory = builder.Configuration.GetValue<bool>("UseInMemoryDb")
    || string.Equals(Environment.GetEnvironmentVariable("USE_INMEMORY_DB"), "true", StringComparison.OrdinalIgnoreCase);

if (useInMemory)
{
    builder.Services.AddDbContext<AcademicPortalDbContext>(options =>
        options.UseInMemoryDatabase("EduPulseLiveDb"));
}
else
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
        ?? "Host=localhost;Port=5432;Database=edupulse_db;Username=postgres;Password=SecretPassword123!";
    builder.Services.AddDbContext<AcademicPortalDbContext>(options =>
        options.UseNpgsql(connectionString));
}

var jwtKey = builder.Configuration["Jwt:Key"] ?? "SuperSecretEduPulseKeyForJwtAuthentication2026!";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "EduPulseAPI";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "EduPulseClient";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AcademicPortalDbContext>();
    if (useInMemory)
    {
        db.Database.EnsureCreated();
        DbSeeder.Seed(db);
    }
}

app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
