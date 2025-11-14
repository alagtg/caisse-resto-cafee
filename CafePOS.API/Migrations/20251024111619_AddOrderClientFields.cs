using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CafePOS.API.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderClientFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "FromClient",
                table: "Orders",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsApproved",
                table: "Orders",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "FromClient",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "IsApproved",
                table: "Orders");
        }
    }
}
