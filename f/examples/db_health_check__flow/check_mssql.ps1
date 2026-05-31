param(
    [string]$Host,
    [int]$Port = 1433
)

$result = @{
    host   = $Host
    port   = $Port
    status = "unknown"
}

try {
    $tcp = New-Object System.Net.Sockets.TcpClient
    $connect = $tcp.BeginConnect($Host, $Port, $null, $null)
    $wait = $connect.AsyncWaitHandle.WaitOne(5000, $false)

    if ($wait) {
        $tcp.EndConnect($connect)
        $result.status = "reachable"
    } else {
        $result.status = "timeout"
    }
    $tcp.Close()
} catch {
    $result.status = "error"
    $result.error = $_.Exception.Message
}

$result
