$routesDir = ".\routes"
$files = Get-ChildItem -Path $routesDir -Filter "*.js" -Recurse

Write-Host "Scanning route files for middleware import issues..."

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw
    $modified = $false
    
    # Check for authenticate middleware import issues
    if ($content -match "const\s*{\s*authenticate\s*}\s*=\s*require\s*\(\s*['\""]\.\.\/middleware\/auth['\""]\s*\)") {
        Write-Host "Fixing authenticate middleware import in $($file.Name)"
        $content = $content -replace "const\s*{\s*authenticate\s*}\s*=\s*require\s*\(\s*['\""]\.\.\/middleware\/auth['\""]\s*\)", "const authenticate = require('../middleware/auth') // Import directly, not destructured"
        $modified = $true
    }
    
    # Check for authorize middleware import issues
    if ($content -match "const\s*authorize\s*=\s*require\s*\(\s*['\""]\.\.\/middleware\/authorize['\""]\s*\)") {
        Write-Host "Fixing authorize middleware import in $($file.Name)"
        $content = $content -replace "const\s*authorize\s*=\s*require\s*\(\s*['\""]\.\.\/middleware\/authorize['\""]\s*\)", "const { authorize } = require('../middleware/authorize') // Import as part of an object"
        $modified = $true
    }
    
    # Save the modified content if changes were made
    if ($modified) {
        Set-Content -Path $file.FullName -Value $content
        Write-Host "Updated $($file.Name)"
    }
}

Write-Host "Middleware import fixes complete!"
