param(
    [string]$Hostname = "localhost"
)

$checks = @{}

# DNS resolution
try {
    $resolved = [System.Net.Dns]::GetHostAddresses($Hostname)
    $checks.dns_ok = $true
    $checks.dns_addresses = ($resolved | ForEach-Object { $_.ToString() })
} catch {
    $checks.dns_ok = $false
    $checks.dns_error = $_.Exception.Message
}

# Process count
$checks.process_count = (Get-Process).Count

# Disk space on current volume
$drive = (Get-Location).Drive.Name + ":"
try {
    $disk = Get-PSDrive -Name (Get-Location).Drive.Name
    $checks.disk_free_gb = [math]::Round($disk.Free / 1GB, 2)
    $checks.disk_used_gb = [math]::Round($disk.Used / 1GB, 2)
} catch {
    $checks.disk_free_gb = $null
}

# Environment info
$checks.powershell_version = $PSVersionTable.PSVersion.ToString()
$checks.os_description = [System.Runtime.InteropServices.RuntimeInformation]::OSDescription

@{
    hostname = $Hostname
    checks   = $checks
    checked_at = (Get-Date -Format "o")
}
