#requires -Version 7
[CmdletBinding()]
param(
    [ValidateSet('P01','P02','P03','P04','P05','P06','P07','P08','P09-A','P09-B','P09-C','P10')]
    [string[]] $Experimentos = @('P01','P02','P03','P04','P05','P06','P07','P08'),
    [ValidateRange(3, 30)] [int] $Mediciones = 3,
    [ValidateRange(1, 64)] [int] $WorkersP09 = 2,
    [ValidateRange(1, 10000)] [int] $CasosEsperados = 128,
    [ValidateSet('4a','4b')] [string] $Fase = '4a',
    [switch] $MuestrearRecursos,
    [switch] $SoloPlan
)

$ErrorActionPreference = 'Stop'
if (!$IsWindows -and $MuestrearRecursos) { throw 'El muestreo CIM requiere Windows.' }

$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $raiz
$jest = Join-Path $raiz 'node_modules/jest/bin/jest.js'
$node = Get-Command node -CommandType Application | Select-Object -First 1 -ExpandProperty Source
$protegidos = @('src','tests','cypress','package.json','package-lock.json','jest.config.cjs','cypress.config.js','vite.config.js','scripts/informe-e2e.js','scripts/ejecutar-e2e.js','.github')
$referencia = (git rev-parse HEAD).Trim()
$lock = (Get-FileHash package-lock.json -Algorithm SHA256).Hash

function Confirmar-Referencia {
    if ((git rev-parse HEAD).Trim() -ne $referencia -or
        (Get-FileHash package-lock.json -Algorithm SHA256).Hash -ne $lock -or
        (git status --porcelain -- $protegidos)) {
        throw 'Cambió el commit, el lockfile o un archivo que afecta las pruebas.'
    }
}

$variantes = [ordered]@{
    P01 = @('--coverage')
    P02 = @('--coverage=false')
    P03 = @('--coverage','--runInBand')
    P04 = @('--coverage','--maxWorkers=2')
    P05 = @('--coverage','--maxWorkers=4')
    P06 = @('--coverage','--runInBand','--detectOpenHandles')
    P07 = @('--coverage=false','--runTestsByPath')
    P08 = @('--coverage')
    'P09-A' = @('--coverage',"--maxWorkers=$WorkersP09")
    'P09-B' = @('--coverage',"--maxWorkers=$WorkersP09")
    'P09-C' = @('--coverage',"--maxWorkers=$WorkersP09")
    P10 = @('--coverage','--maxWorkers=4')
}
if ($IsWindows) {
    $workersHistoricos = & $node -p "Math.max(1, require('node:os').availableParallelism() - 1)"
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo calcular el paralelismo histórico de Jest.' }
    foreach ($perfil in @('P01','P02','P08')) {
        $variantes[$perfil] += "--maxWorkers=$workersHistoricos"
    }
}
$condiciones = @{
    'P09-A' = 'Cierra las herramientas adicionales de desarrollo y detén sus cargas locales.'
    'P09-B' = 'Deja abiertas e inactivas las herramientas adicionales de desarrollo.'
    'P09-C' = 'Mantén una carga de desarrollo concurrente representativa durante todo el bloque y detén las demás cargas de desarrollo.'
    P10 = 'Ejecuta el bloque con PowerShell y los procesos habituales del sistema, sin navegadores ni otras herramientas de desarrollo.'
}
$lentas = @('interfaz.test.jsx','lanzador-e2e.test.js','plan-personal.test.jsx','detalle-entrenamiento.test.jsx')
$plan = foreach ($id in $Experimentos) {
    $suites = if ($id -eq 'P07') { $lentas } else { @('todas') }
    foreach ($suite in $suites) {
        $parametros = @($variantes[$id])
        if ($suite -ne 'todas') { $parametros += "tests/integration/$suite" }
        [pscustomobject]@{
            id = $id
            suite = $suite
            parametros = $parametros
            calentamientos = [int]($id -ne 'P06')
            mediciones = if ($id -eq 'P06') { 1 } else { $Mediciones }
            condicion = $condiciones[$id]
        }
    }
}
if ($SoloPlan) {
    $plan | ConvertTo-Json -Depth 5
    return
}
if (!(Test-Path -LiteralPath $jest)) { throw 'Jest no está instalado en el proyecto.' }
Confirmar-Referencia

$codigoFallido = $false
$marca = [DateTimeOffset]::UtcNow.ToString('yyyyMMdd-HHmmss')
$salida = Join-Path $raiz ("test-results/fase-$Fase/" + $marca + '-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $salida -Force | Out-Null
$cache = Join-Path $salida 'cache-jest'
$opcionesBase = @('--experimental-vm-modules', $jest, "--cacheDirectory=$cache", '--seed=42004')
$ambiente = & $node --input-type=module -e "import os from 'node:os'; console.log(JSON.stringify({platform:os.platform(),release:os.release(),arch:os.arch(),logical:os.cpus().length,parallelism:os.availableParallelism(),totalBytes:os.totalmem(),freeBytes:os.freemem()}))" | ConvertFrom-Json
[pscustomobject]@{
    commit = $referencia
    lockSha256 = $lock
    node = (& $node --version)
    npm = if ($IsWindows) { (& npm.cmd --version) } else { (& npm --version) }
    powershell = $PSVersionTable.PSVersion.ToString()
    ambiente = $ambiente
    muestreo = [bool]$MuestrearRecursos
    plan = $plan
} | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $salida 'entorno.json') -Encoding utf8

function Obtener-Arbol([int] $raizPid) {
    $tabla = @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,CommandLine,WorkingSetSize,KernelModeTime,UserModeTime,ReadTransferCount,WriteTransferCount)
    $ids = [Collections.Generic.HashSet[int]]::new()
    [void]$ids.Add($raizPid)
    do {
        $antes = $ids.Count
        foreach ($fila in $tabla) {
            if ($ids.Contains([int]$fila.ParentProcessId)) { [void]$ids.Add([int]$fila.ProcessId) }
        }
    } while ($antes -ne $ids.Count)
    $instante = [DateTimeOffset]::UtcNow.ToString('o')
    foreach ($fila in $tabla) {
        if (!$ids.Contains([int]$fila.ProcessId)) { continue }
        [pscustomobject]@{
            utc = $instante
            pid = $fila.ProcessId
            padre = $fila.ParentProcessId
            tipo = if ($fila.ProcessId -eq $raizPid) { 'principal' }
                   elseif ($fila.CommandLine -match 'jest-worker.*processChild') { 'worker' }
                   else { 'hijo' }
            workingSetBytes = $fila.WorkingSetSize
            cpu100ns = [long]$fila.KernelModeTime + [long]$fila.UserModeTime
            lecturaBytes = $fila.ReadTransferCount
            escrituraBytes = $fila.WriteTransferCount
        }
    }
}

function Ejecutar-Jest($argumentos, [string]$directorio) {
    $inicio = [Diagnostics.ProcessStartInfo]::new($node)
    $inicio.WorkingDirectory = $raiz
    $inicio.UseShellExecute = $false
    $inicio.RedirectStandardOutput = $true
    $inicio.RedirectStandardError = $true
    foreach ($a in $argumentos) { $inicio.ArgumentList.Add($a) }
    $stdout = [IO.File]::Create((Join-Path $directorio 'stdout.log'))
    $stderr = [IO.File]::Create((Join-Path $directorio 'stderr.log'))
    $proceso = $null
    $muestras = [Collections.Generic.List[object]]::new()
    $puedeMuestrear = [bool]$MuestrearRecursos
    try {
        $reloj = [Diagnostics.Stopwatch]::StartNew()
        $proceso = [Diagnostics.Process]::Start($inicio)
        $copiaOut = $proceso.StandardOutput.BaseStream.CopyToAsync($stdout)
        $copiaErr = $proceso.StandardError.BaseStream.CopyToAsync($stderr)
        if ($puedeMuestrear) {
            do {
                try {
                    foreach ($muestra in (Obtener-Arbol $proceso.Id)) { $muestras.Add($muestra) }
                } catch {
                    Write-Warning "No se pudo muestrear con CIM: $($_.Exception.Message)"
                    $puedeMuestrear = $false
                }
            } while ($puedeMuestrear -and !$proceso.WaitForExit(1000))
        }
        $proceso.WaitForExit()
        $reloj.Stop()
        $copiaOut.GetAwaiter().GetResult()
        $copiaErr.GetAwaiter().GetResult()
        if ($muestras.Count) {
            $muestras | Export-Csv -LiteralPath (Join-Path $directorio 'procesos.csv') -Encoding utf8
            $picos = $muestras | Group-Object tipo | ForEach-Object {
                $medidas = $_.Group | Group-Object utc | ForEach-Object {
                    [pscustomobject]@{cantidad = $_.Count; bytes = ($_.Group | Measure-Object workingSetBytes -Sum).Sum}
                }
                [pscustomobject]@{
                    tipo = $_.Name
                    maxSimultaneosObservados = ($medidas | Measure-Object cantidad -Maximum).Maximum
                    picoWorkingSetSumadoBytes = ($medidas | Measure-Object bytes -Maximum).Maximum
                }
            }
            ConvertTo-Json -InputObject @($picos) | Set-Content -LiteralPath (Join-Path $directorio 'picos-observados.json') -Encoding utf8
            try {
                $residuales = @(Obtener-Arbol $proceso.Id)
                ConvertTo-Json -InputObject $residuales -Depth 4 | Set-Content -LiteralPath (Join-Path $directorio 'residuales.json') -Encoding utf8
            } catch { Write-Warning 'No se pudo inspeccionar el árbol después del cierre.' }
        }
        [pscustomobject]@{codigo = $proceso.ExitCode; realMs = $reloj.ElapsedMilliseconds}
    } finally {
        if ($proceso -and !$proceso.HasExited) { $proceso.Kill($true); $proceso.WaitForExit() }
        if ($proceso) { $proceso.Dispose() }
        $stdout.Dispose()
        $stderr.Dispose()
    }
}

$registros = [Collections.Generic.List[object]]::new()
foreach ($variante in $plan) {
    Confirmar-Referencia
    $observacion = $null
    if ($variante.condicion) {
        Write-Host "$($variante.id) · $($variante.condicion)"
        $observacion = Read-Host 'Describe la condición y confirma que está estable (Entrar vacío omite este bloque)'
        if (!$observacion.Trim()) { continue }
    }
    $grupo = Join-Path $salida ($variante.id + '-' + $variante.suite)
    New-Item -ItemType Directory -Path $grupo | Out-Null
    $config = & $node @opcionesBase @($variante.parametros) --showConfig
    if ($LASTEXITCODE -ne 0) { throw "No se obtuvo la configuración de $($variante.id)." }
    $config | Set-Content -LiteralPath (Join-Path $grupo 'jest-config.json') -Encoding utf8
    $efectiva = ($config -join "`n" | ConvertFrom-Json).globalConfig
    $primera = if ($variante.calentamientos) { 0 } else { 1 }

    foreach ($numero in $primera..$variante.mediciones) {
        Confirmar-Referencia
        $carpeta = Join-Path $grupo ('ejecucion-' + $numero)
        New-Item -ItemType Directory -Path $carpeta | Out-Null
        $informe = Join-Path $carpeta 'jest-results.json'
        $argsJest = $opcionesBase + $variante.parametros + @('--verbose','--json',"--outputFile=$informe","--coverageDirectory=$carpeta/cobertura")
        $resultado = Ejecutar-Jest $argsJest $carpeta
        $reporte = $null
        $errorInforme = $null
        try {
            $reporte = Get-Content -Raw -LiteralPath $informe | ConvertFrom-Json
        } catch {
            $errorInforme = $_.Exception.Message
        }
        $log = Get-Content -Raw -LiteralPath (Join-Path $carpeta 'stderr.log')
        $tiempo = [regex]::Match((($log ?? '') -replace '\x1B\[[0-9;]*m',''), '(?m)^Time:\s+(\d+(?:\.\d+)?) s')
        $totalEsperado = switch ($variante.suite) {
            'interfaz.test.jsx' { 17 }
            'lanzador-e2e.test.js' { 18 }
            'plan-personal.test.jsx' { 14 }
            'detalle-entrenamiento.test.jsx' { 8 }
            default { $CasosEsperados }
        }
        $suitesEsperadas = if ($variante.suite -eq 'todas') { 16 } else { 1 }
        $valida = $resultado.codigo -eq 0 -and $reporte.success -and
            $reporte.numPassedTests -eq $totalEsperado -and $reporte.numPassedTestSuites -eq $suitesEsperadas
        $registro = [pscustomobject]@{
            experimento = $variante.id
            suite = $variante.suite
            numero = $numero
            calentamiento = $numero -eq 0
            valida = $valida
            codigo = $resultado.codigo
            realMs = $resultado.realMs
            jestSegundos = if ($tiempo.Success) { [double]::Parse($tiempo.Groups[1].Value, [Globalization.CultureInfo]::InvariantCulture) }
            errorInforme = $errorInforme
            casos = $reporte.numPassedTests
            suites = $reporte.numPassedTestSuites
            maxWorkersEfectivo = $efectiva.maxWorkers
            runInBand = $efectiva.runInBand -or $efectiva.detectOpenHandles
            cobertura = $efectiva.collectCoverage
            observacion = $observacion
            argumentos = $argsJest
        }
        $registro | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $carpeta 'ejecucion.json') -Encoding utf8
        if ($reporte.success) {
            $reporte.testResults | ForEach-Object {
                $nombre = Split-Path $_.name -Leaf
                $_.assertionResults | Select-Object @{n='suite';e={$nombre}}, fullName, status, duration
            } | Export-Csv -LiteralPath (Join-Path $carpeta 'casos.csv') -Encoding utf8
        }
        $registros.Add($registro)
        if (!$valida) { $codigoFallido = $true }
        Write-Host "$($variante.id) $($variante.suite) #${numero}: código $($resultado.codigo), $($resultado.realMs) ms"
    }
}
Confirmar-Referencia
ConvertTo-Json -InputObject @($registros.ToArray()) -Depth 6 | Set-Content -LiteralPath (Join-Path $salida 'ejecuciones.json') -Encoding utf8
$registros | Where-Object { $_.valida -and !$_.calentamiento -and $_.experimento -ne 'P06' } |
    Group-Object experimento,suite | ForEach-Object {
        $tiempos = @($_.Group.realMs | Sort-Object)
        $delRunner = @($_.Group.jestSegundos | Where-Object { $null -ne $_ } | Sort-Object)
        $centro = [int][math]::Floor($tiempos.Count / 2)
        $mediana = if ($tiempos.Count % 2) { $tiempos[$centro] }
                   else { ($tiempos[$centro - 1] + $tiempos[$centro]) / 2 }
        $j = [int][math]::Floor($delRunner.Count / 2)
        $medianaRunner = if ($delRunner.Count % 2) { $delRunner[$j] }
                         elseif ($delRunner.Count) { ($delRunner[$j - 1] + $delRunner[$j]) / 2 }
        [pscustomobject]@{
            grupo = $_.Name
            n = $tiempos.Count
            comparable = $tiempos.Count -ge 3
            minimoMs = $tiempos[0]
            medianaMs = $mediana
            maximoMs = $tiempos[-1]
            medicionesJest = $delRunner.Count
            minimoJestSegundos = $delRunner | Select-Object -First 1
            medianaJestSegundos = $medianaRunner
            maximoJestSegundos = $delRunner | Select-Object -Last 1
            maxWorkersEfectivo = $_.Group[0].maxWorkersEfectivo
        }
    } | Export-Csv -LiteralPath (Join-Path $salida 'resumen.csv') -Encoding utf8
Write-Host "Informes guardados en $salida"
if ($codigoFallido) { exit 1 }
