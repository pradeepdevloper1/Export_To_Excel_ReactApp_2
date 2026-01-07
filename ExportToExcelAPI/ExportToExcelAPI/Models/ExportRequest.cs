namespace ExportToExcelAPI.Models
{
    public class ExportRequest
    {
        public string ConnectionString { get; set; }
        public string DatabaseName { get; set; }
        public string TableName { get; set; }
    }
}
