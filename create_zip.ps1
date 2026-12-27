# Create zip of DevPath-Major project excluding non-code/downloadable files
$source = "d:\projects\DevPath-Major"
$destination = "d:\projects\updated_devpath.zip"

# Remove existing zip if present
Remove-Item $destination -Force -ErrorAction SilentlyContinue

# Directories to exclude (matched against any path segment)
$excludeDirs = @(
    'node_modules',
    '.gradle',
    'gradle',
    'build',
    'venv',
    '__pycache__',
    '.git',
    '.agent',
    '.planning',
    '.idea',
    'uploads',
    'vectorstore',
    'DevPath-Major',   # nested duplicate directory
    'New folder',
    'models',          # AI model weights (Qwen, sentence-transformers etc.)
    'training'         # training data
)

# File patterns to exclude
$excludeFilePatterns = @(
    '*.log',
    '*.hprof',
    '*.zip',
    'package-lock.json',
    '*.safetensors',
    '*.bin',
    '*.onnx',
    '*.pt',
    '*.pth',
    'create_zip.ps1'
)

# Gather all files, filtering out excluded dirs and files
$files = Get-ChildItem -Path $source -Recurse -File | Where-Object {
    $fullPath = $_.FullName
    $relativePath = $fullPath.Substring($source.Length + 1)
    $pathParts = $relativePath.Split('\')
    
    # Check if any path segment matches an excluded directory
    foreach ($part in $pathParts) {
        if ($excludeDirs -contains $part) {
            return $false
        }
    }
    
    # Check if file matches excluded patterns
    foreach ($pattern in $excludeFilePatterns) {
        if ($_.Name -like $pattern) { return $false }
    }
    
    return $true
}

Write-Host "Files to include: $($files.Count)"
foreach ($f in $files) {
    $rel = $f.FullName.Substring($source.Length + 1)
    Write-Host "  + $rel"
}

Write-Host "`nCreating zip..."

# Use .NET ZipArchive for structure-preserving zip
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zip = [System.IO.Compression.ZipFile]::Open($destination, 'Create')

foreach ($file in $files) {
    $relativePath = $file.FullName.Substring($source.Length + 1)
    $entryName = "updated_devpath/" + $relativePath.Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $zip, $file.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
}

$zip.Dispose()

$zipSize = (Get-Item $destination).Length
$sizeMB = [math]::Round($zipSize / 1MB, 2)
Write-Host "`nDone! Created: $destination ($sizeMB MB)"
Write-Host "Total files in zip: $($files.Count)"
