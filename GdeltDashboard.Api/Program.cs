using Microsoft.EntityFrameworkCore;
using GdeltDashboard.Api.Data;
using GdeltDashboard.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Standard API service registration
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Registers the memory cache used by the sync service for rate-limit tracking
builder.Services.AddMemoryCache();

builder.Services.AddDbContext<GdeltDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Configures the typed HttpClient for GDELT API interactions
builder.Services.AddHttpClient<IGdeltSyncService, GdeltSyncService>(client =>
{
    var baseUrl = builder.Configuration["GdeltApi:BaseUrl"];
    if (string.IsNullOrWhiteSpace(baseUrl))
    {
        throw new InvalidOperationException("GdeltApi:BaseUrl is not configured.");
    }
    client.BaseAddress = new Uri(baseUrl);
    client.DefaultRequestHeaders.Add("User-Agent", "GdeltDashboard/1.0");
    client.Timeout = TimeSpan.FromSeconds(60);
});

// Configures Cross-Origin Resource Sharing (CORS) for the frontend development server
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();

    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<GdeltDbContext>();
    dbContext.Database.EnsureCreated();
}

app.UseHttpsRedirection();
app.UseCors();

// Maps controllers to handle incoming requests
app.MapControllers();

app.Run();
