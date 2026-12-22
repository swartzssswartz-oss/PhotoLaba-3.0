param([Parameter(Mandatory)][string]$File, [switch]$Full, [switch]$Brave)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$edgePath = Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'
if ($Brave) { $edgePath = Join-Path $env:ProgramFiles 'BraveSoftware\Brave-Browser\Application\brave.exe' }
$token = [guid]::NewGuid().ToString('N')
$testFile = Join-Path $root "check-$token.html"
$work = Join-Path ([IO.Path]::GetTempPath()) "svema-check-$token"
New-Item -ItemType Directory -Path $work | Out-Null
$report = Join-Path $work 'dom.txt'
try {
    $html = [IO.File]::ReadAllText((Join-Path $root 'index.html'))
    $sample = Join-Path $work 'fixture.js'
    $path = (Resolve-Path -LiteralPath $File).Path
    $name = ConvertTo-Json ([IO.Path]::GetFileName($path)) -Compress
    $data = [Convert]::ToBase64String([IO.File]::ReadAllBytes($path))
    [IO.File]::WriteAllText($sample, "window.fixture = new File([Uint8Array.fromBase64('$data')],$name)")
    $data = $null
    $fixtureUrl = [uri]::new($sample).AbsoluteUri
    $scripts = "<script src='$fixtureUrl'></script><script src='tests/raw-test.js'></script>"
    [IO.File]::WriteAllText($testFile, $html.Replace('</head>', $scripts + '</head>'))
    $url = [uri]::new($testFile).AbsoluteUri

    if ($Full) { $url += "?full" }
    $argsList = @('--headless=new', '--disable-gpu', '--disable-accelerated-2d-canvas', '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', "--user-data-dir=`"$work\profile`"",
        '--virtual-time-budget=150000', '--dump-dom', $url)
    $browser = Start-Process -FilePath $edgePath -ArgumentList $argsList -WindowStyle Hidden -PassThru -RedirectStandardOutput $report -RedirectStandardError (Join-Path $work 'edge.log')
    if (!$browser.WaitForExit(165000)) {
        $browser.Kill()
        throw 'Edge test timed out'
    }
    if (!(Get-Item $report).Length) { Get-Content (Join-Path $work 'edge.log') -Tail 6; throw "Browser exited $($browser.ExitCode)" }
    $summary = [regex]::Match((Get-Content -LiteralPath $report -Raw),'(?s)<title>.*?</title>').Value
    Write-Output $summary
    if ($summary -notmatch 'PASS</title>' -or $summary -match 'FAIL|ERROR|REJECT') { throw 'RAW test failed' }
} finally {
    if (Test-Path -LiteralPath $testFile) { Remove-Item -LiteralPath $testFile }
    $expected = [IO.Path]::GetFullPath((Join-Path ([IO.Path]::GetTempPath()) "svema-check-$token"))
    if ((Resolve-Path -LiteralPath $work).Path -eq $expected) {
        Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
    }
}

