$ports = @(3000, 3001, 3002, 3003)
foreach ($port in $ports) {
    $connections = netstat -ano | Select-String ":$port"
    foreach ($conn in $connections) {
        $parts = $conn -split '\s+'
        $processId = $parts[-1]
        if ($processId -match '^\d+$') {
            Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        }
    }
}
Write-Host "Ports cleared"
