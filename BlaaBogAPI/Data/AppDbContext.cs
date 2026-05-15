using BlaaBogAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace BlaaBogAPI.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Class> Classes => Set<Class>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Page> Pages => Set<Page>();
    public DbSet<MediaFile> MediaFiles => Set<MediaFile>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<Page>()
            .HasOne(p => p.User)
            .WithMany(u => u.Pages)
            .HasForeignKey(p => p.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<MediaFile>()
            .HasOne(m => m.Page)
            .WithMany(p => p.MediaFiles)
            .HasForeignKey(m => m.PageId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
