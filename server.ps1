$root = Split-Path $MyInvocation.MyCommand.Path
$mime = @{
  ".html"="text/html; charset=utf-8"; ".png"="image/png"; ".jpg"="image/jpeg"
  ".jpeg"="image/jpeg"; ".css"="text/css"; ".js"="application/javascript"
  ".svg"="image/svg+xml"; ".ico"="image/x-icon"; ".woff2"="font/woff2"
}
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:3000/")
$listener.Start()
Write-Host "Server running at http://localhost:3000"
while ($listener.IsListening) {
  $ctx  = $listener.GetContext()
  $req  = $ctx.Request
  $resp = $ctx.Response
  $rawUrl = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
  if ($rawUrl -eq "/" -or $rawUrl -eq "") { $rawUrl = "/index.html" }
  $file = Join-Path $root $rawUrl.TrimStart("/")
  if (Test-Path $file -PathType Leaf) {
    $ext  = [System.IO.Path]::GetExtension($file).ToLower()
    $ct   = if ($mime[$ext]) { $mime[$ext] } else { "application/octet-stream" }
    $data = [System.IO.File]::ReadAllBytes($file)
    $resp.ContentType     = $ct
    $resp.ContentLength64 = $data.Length
    $resp.OutputStream.Write($data, 0, $data.Length)
  } else {
    $resp.StatusCode = 404
    $body = [Text.Encoding]::UTF8.GetBytes("404 Not Found")
    $resp.ContentType = "text/plain"
    $resp.ContentLength64 = $body.Length
    $resp.OutputStream.Write($body, 0, $body.Length)
  }
  $resp.OutputStream.Close()
}
