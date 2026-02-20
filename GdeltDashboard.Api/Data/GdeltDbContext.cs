namespace GdeltDashboard.Api.Data;

using Microsoft.EntityFrameworkCore;
using Models;

/**
 * Database context for the GDELT Dashboard application.
 * Manages the persistence of article metadata and associated metrics.
 */
public class GdeltDbContext(DbContextOptions<GdeltDbContext> options) : DbContext(options)
{
    /**
     * Collection of synchronized GDELT articles.
     */
    public DbSet<GdeltArticle> Articles => Set<GdeltArticle>();

    /**
     * Configures the schema mapping and constraints for the GDELT domain model.
     * @param modelBuilder The builder used to define the database schema.
     */
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<GdeltArticle>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Url)
                .IsRequired()
                .HasMaxLength(2048);

            entity.Property(e => e.Title)
                .IsRequired()
                .HasMaxLength(1024);

            entity.HasIndex(e => e.Url)
                .IsUnique();
        });
    }
}
