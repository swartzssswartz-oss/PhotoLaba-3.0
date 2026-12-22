param([switch]$Full)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$edgePath = Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'
$token = [guid]::NewGuid().ToString('N')
$testFile = Join-Path $root "check-$token.html"
$work = Join-Path ([IO.Path]::GetTempPath()) "svema-check-$token"
New-Item -ItemType Directory -Path $work | Out-Null
$report = Join-Path $work 'dom.txt'
try {
    $html = [IO.File]::ReadAllText((Join-Path $root 'index.html'))
    [IO.File]::WriteAllText($testFile, $html.Replace('</head>', '<script src="tests/advanced-test.js"></script><script src="tests/studio-test.js"></script></head>'))
    $url = [uri]::new($testFile).AbsoluteUri
    if ($Full) { $url += '?full' }
    $argsList = @('--headless=new', '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', "--user-data-dir=`"$work\profile`"",
        '--virtual-time-budget=150000', '--dump-dom', $url)
    $browser = Start-Process -FilePath $edgePath -ArgumentList $argsList -WindowStyle Hidden -PassThru -RedirectStandardOutput $report -RedirectStandardError (Join-Path $work 'edge.log')
    if (!$browser.WaitForExit(110000)) {
        $browser.Kill()
        throw 'Edge test timed out'
    }
    $summary = [regex]::Match((Get-Content -LiteralPath $report -Raw),'(?s)<title>.*?</title>').Value
    Write-Output $summary
    if ($summary -notmatch 'PASS</title>' -or $summary -match 'FAIL|ERROR|REJECT') { throw 'Studio test failed' }
} finally {
    if (Test-Path -LiteralPath $testFile) { Remove-Item -LiteralPath $testFile }
    $expected = [IO.Path]::GetFullPath((Join-Path ([IO.Path]::GetTempPath()) "svema-check-$token"))
    if ((Resolve-Path -LiteralPath $work).Path -eq $expected) {
        Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
    }
}

