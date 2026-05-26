# PowerShell script to create MySQL database for UPI Analyzer

Add-Type -AssemblyName "System.Data"

$serverName = "localhost"
$username = "root"
$password = "Engineer@#4599"
$database = "upi_analyzer"

# Connection string without database (to connect to MySQL server)
$connectionString = "server=$serverName;uid=$username;pwd=$password;"

try {
    Write-Host "Connecting to MySQL server..." -ForegroundColor Cyan
    $connection = New-Object MySql.Data.MySqlClient.MySqlConnection($connectionString)
    $connection.Open()
    Write-Host "Connected successfully!" -ForegroundColor Green
    
    $command = $connection.CreateCommand()
    $command.CommandText = "CREATE DATABASE IF NOT EXISTS $database"
    $command.ExecuteNonQuery() | Out-Null
    Write-Host "Database '$database' created successfully!" -ForegroundColor Green
    
    $connection.Close()
    Write-Host "Connection closed." -ForegroundColor Green
    
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Make sure MySQL is running and credentials are correct." -ForegroundColor Yellow
}
