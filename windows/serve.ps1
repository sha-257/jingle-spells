# Serves the game to this computer only, using the PowerShell built into Windows. Started by play.bat.
param([int]$Port = 8437, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath([IO.Path]::Combine($PSScriptRoot, '..', 'game')) + [IO.Path]::DirectorySeparatorChar
$url = "http://localhost:$Port/"
$types = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.txt' = 'text/plain; charset=utf-8'; '.json' = 'application/json'; '.mp3' = 'audio/mpeg'; '.woff2' = 'font/woff2'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)
try { $listener.Start() } catch {
  $running = $false
  try { $running = (Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 ($url + 'shared.js')).Content -match 'JINGLE_SPELLS' } catch { }
  if ($running) {
    Write-Host 'Jingle Spells is already running. Opening it in your browser.'
    if (-not $NoBrowser) { Start-Process $url }
    exit 0
  }
  Write-Host "The game could not start: $($_.Exception.Message)"
  Write-Host 'Restart the computer and try again.'
  exit 1
}

Write-Host ''
Write-Host '  JINGLE SPELLS is running.'
Write-Host ''
Write-Host "  It should open in your browser. If not, type this into the address bar: $url"
Write-Host '  Keep this window open while you play. Close it when the party is over.'
Write-Host ''
if (-not $NoBrowser) { try { Start-Process $url } catch { } }

try {
  while ($listener.IsListening) {
    $next = $listener.GetContextAsync()
    while (-not $next.AsyncWaitHandle.WaitOne(250)) { }  # short waits so Ctrl+C works
    try {
      $context = $next.GetAwaiter().GetResult()
      $response = $context.Response
      $name = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart('/')
      if ($name -eq '') { $name = 'index.html' }
      $file = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $name))
      if ($file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($file)) {
        $bytes = [IO.File]::ReadAllBytes($file)
        $type = $types[[IO.Path]::GetExtension($file).ToLowerInvariant()]
        if (-not $type) { $type = 'application/octet-stream' }
        $response.ContentType = $type
        $response.Headers.Add('Cache-Control', 'no-cache')
        $response.ContentLength64 = $bytes.Length
        if ($context.Request.HttpMethod -ne 'HEAD') { $response.OutputStream.Write($bytes, 0, $bytes.Length) }
      } else { $response.StatusCode = 404 }
      $response.Close()
    } catch { try { $response.Abort() } catch { } }  # the browser gave up on a request; carry on
  }
} finally { $listener.Close() }
