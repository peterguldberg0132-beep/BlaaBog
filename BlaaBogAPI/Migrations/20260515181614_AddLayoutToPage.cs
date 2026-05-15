using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BlaaBogAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddLayoutToPage : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Layout",
                table: "Pages",
                type: "TEXT",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Layout",
                table: "Pages");
        }
    }
}
