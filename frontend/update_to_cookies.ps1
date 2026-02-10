# Script para actualizar todos los archivos API y añadir credentials: 'include'

Write-Host "=== Actualizando archivos para usar cookies HttpOnly ===" -ForegroundColor Cyan
Write-Host ""

$files = @(
    "src\api\almacenes.ts",
    "src\api\choferes.ts",
    "src\api\detallesAlmacen.ts",
    "src\api\detallesVehiculos.ts",
    "src\api\historialMovimientos.ts",
    "src\api\instituciones.ts",
    "src\api\insumos.ts",
    "src\api\inventario.ts",
    "src\api\proveedores.ts",
    "src\api\retiros.ts",
    "src\api\transferencias.ts",
    "src\api\usuarios.ts",
    "src\api\vehiculos.ts",
    "src\api\services\dashboard.ts",
    "src\api\services\farmacias.ts",
    "src\api\services\usuarios.ts",
    "src\api\services\usuariosInstitucion.ts",
    "src\services\retiroService.ts",
    "src\components\RetiroWizard.tsx",
    "src\pages\AdminMaster\AdminMasterAlmacenes.tsx"
)

$updated = 0
$skipped = 0
$errors = 0

foreach ($file in $files) {
    if (Test-Path $file) {
        try {
            $content = Get-Content $file -Raw -Encoding UTF8
            
            # Patrón 1: fetch con headers pero sin credentials
            # Buscar: fetch(url, { headers:
            # Reemplazar: fetch(url, { credentials: 'include', headers:
            $pattern1 = "(\s+)(const\s+\w+\s*=\s*await\s+)?fetch\(([^,]+),\s*\{\s*headers:"
            $replacement1 = "`$1`$2fetch(`$3, {`n`$1  credentials: 'include',`n`$1  headers:"
            
            # Patrón 2: fetch con method pero sin credentials
            # Buscar: fetch(url, { method:
            # Reemplazar: fetch(url, { credentials: 'include', method:
            $pattern2 = "(\s+)(const\s+\w+\s*=\s*await\s+)?fetch\(([^,]+),\s*\{\s*method:"
            $replacement2 = "`$1`$2fetch(`$3, {`n`$1  credentials: 'include',`n`$1  method:"
            
            $originalContent = $content
            
            # Aplicar reemplazos solo si NO tiene ya credentials
            if ($content -notmatch "credentials:\s*['\`"]include['\`"]") {
                $content = $content -replace $pattern1, $replacement1
                $content = $content -replace $pattern2, $replacement2
                
                if ($content -ne $originalContent) {
                    Set-Content $file -Value $content -Encoding UTF8 -NoNewline
                    Write-Host "✅ Actualizado: $file" -ForegroundColor Green
                    $updated++
                } else {
                    Write-Host "⏭️  Sin cambios: $file" -ForegroundColor Yellow
                    $skipped++
                }
            } else {
                Write-Host "⏭️  Ya actualizado: $file" -ForegroundColor Yellow
                $skipped++
            }
        } catch {
            Write-Host "❌ Error en: $file" -ForegroundColor Red
            Write-Host "   $_" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "⚠️  No encontrado: $file" -ForegroundColor Magenta
        $errors++
    }
}

Write-Host ""
Write-Host "=== Resumen ===" -ForegroundColor Cyan
Write-Host "✅ Actualizados: $updated" -ForegroundColor Green
Write-Host "⏭️  Sin cambios: $skipped" -ForegroundColor Yellow
Write-Host "❌ Errores: $errors" -ForegroundColor Red
Write-Host ""

if ($updated -gt 0) {
    Write-Host "🎉 ¡Migración completada! Los archivos ahora usan cookies HttpOnly." -ForegroundColor Green
    Write-Host ""
    Write-Host "Siguiente paso:" -ForegroundColor Cyan
    Write-Host "  1. Revisar cambios: git diff" -ForegroundColor White
    Write-Host "  2. Probar login en: http://localhost:5173" -ForegroundColor White
    Write-Host "  3. Verificar cookie en DevTools > Application > Cookies" -ForegroundColor White
}
