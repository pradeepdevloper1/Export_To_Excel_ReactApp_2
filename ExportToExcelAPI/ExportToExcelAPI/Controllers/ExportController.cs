using ExportToExcelAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using OfficeOpenXml;
using System.Data;

namespace ExportToExcelAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ExportController : ControllerBase
    {
        [HttpGet("test-db")]
        public IActionResult TestDb()
        {
            try
            {
                using var con = new SqlConnection(
                    "Server=(localdb)\\MSSQLLocalDB;Database=Exactadb;Trusted_Connection=True;");
                con.Open();
                return Ok("DB Connected");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("excel")]
        public IActionResult ExportToExcel([FromBody] ExportRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.ConnectionString) ||
                string.IsNullOrWhiteSpace(request.TableName))
            {
                return BadRequest("Invalid input");
            }

            var dataTable = new DataTable();
            using (var connection = new SqlConnection(request.ConnectionString))
            {
                connection.Open();

                var query = $"SELECT * FROM [{request.TableName}]";

                using var command = new SqlCommand(query, connection);
                using var adapter = new SqlDataAdapter(command);
                adapter.Fill(dataTable);
            }

            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;

            using var package = new ExcelPackage();
            var worksheet = package.Workbook.Worksheets.Add(request.TableName);

            // Headers
            for (int i = 0; i < dataTable.Columns.Count; i++)
            {
                worksheet.Cells[1, i + 1].Value = dataTable.Columns[i].ColumnName;
            }

            // Rows
            for (int r = 0; r < dataTable.Rows.Count; r++)
            {
                for (int c = 0; c < dataTable.Columns.Count; c++)
                {
                    worksheet.Cells[r + 2, c + 1].Value = dataTable.Rows[r][c];
                }
            }

            var excelBytes = package.GetAsByteArray();
            return File(
                excelBytes,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                $"{request.TableName}.xlsx"
            );
        }
    }
}
