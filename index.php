<?php
function readEnvFile(string $path): array {
    if (!file_exists($path)) {
        return [];
    }

    $vars = [];
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

    foreach ($lines as $line) {
        $line = trim($line);

        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }

        [$key, $value] = explode('=', $line, 2);
        $vars[trim($key)] = trim(trim($value), "\"'");
    }

    return $vars;
}

$env = readEnvFile(__DIR__ . DIRECTORY_SEPARATOR . '.env');
$supabaseUrl = $env['VITE_SUPABASE_URL'] ?? '';
$supabaseKey = $env['VITE_SUPABASE_PUBLISHABLE_KEY'] ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>RestaurantOS</title>
    <meta name="description" content="WAMP-friendly RestaurantOS app powered by PHP, HTML, CSS, and JavaScript." />
    <link rel="stylesheet" href="./wamp-app.css" />
</head>
<body>
    <div id="app">
        <div class="boot-screen">
            <div class="boot-card">
                <p class="eyebrow">RestaurantOS</p>
                <h1>Loading your restaurant app...</h1>
                <p>If this stays here, make sure WAMP can access the internet for Supabase requests.</p>
            </div>
        </div>
    </div>

    <script>
        window.APP_CONFIG = {
            supabaseUrl: <?php echo json_encode($supabaseUrl, JSON_UNESCAPED_SLASHES); ?>,
            supabaseKey: <?php echo json_encode($supabaseKey); ?>
        };
    </script>
    <script type="module" src="./wamp-app.js"></script>
</body>
</html>
