$start = Get-Date
$proc = Start-Process -FilePath "npx" -ArgumentList "next dev -p 3000" -NoNewWindow -PassThru -RedirectStandardOutput "dev-output.txt" -RedirectStandardError "dev-error.txt"
$ready = $false
for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep -Seconds 1
    $out = Get-Content "dev-output.txt" -ErrorAction SilentlyContinue
    $err = Get-Content "dev-error.txt" -ErrorAction SilentlyContinue
    $all = ($out -join "`n") + "`n" + ($err -join "`n")
    if ($all -match "Ready|localhost|ready") {
        $ready = $true
        break
    }
    Write-Host "Waiting... ($($i+1)s)"
}
$elapsed = ((Get-Date) - $start).TotalSeconds
Write-Host "`n--- Dev Server Output ---"
Get-Content "dev-output.txt" -ErrorAction SilentlyContinue
Get-Content "dev-error.txt" -ErrorAction SilentlyContinue
Write-Host "`n--- Timing ---"
if ($ready) { Write-Host "TIME TO READY: $([math]::Round($elapsed, 2)) seconds" } else { Write-Host "TIMEOUT: Did not reach Ready in 60s" }
Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Remove-Item "dev-output.txt" -ErrorAction SilentlyContinue
Remove-Item "dev-error.txt" -ErrorAction SilentlyContinue
