<?php
require_once 'utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON']);
    exit;
}

// Basic validation
if (empty($input['title']) || empty($input['author']) || empty($input['pw']) || empty($input['content'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

$fp = fopen($dataFile, 'r+');
if (flock($fp, LOCK_EX)) {
    $content = stream_get_contents($fp);
    $posts = json_decode($content, true) ?? [];

    $newId = 1;
    if (!empty($posts)) {
        // Find max ID
        $ids = array_column($posts, 'id');
        $newId = max($ids) + 1;
    }

    $newPost = [
        'id' => $newId,
        'title' => htmlspecialchars($input['title'], ENT_QUOTES, 'UTF-8'),
        'author' => htmlspecialchars($input['author'], ENT_QUOTES, 'UTF-8'),
        'pw' => $input['pw'], // Plaintext password as requested (simple board) - In prod use hash!
        'content' => htmlspecialchars($input['content'], ENT_QUOTES, 'UTF-8'),
        'date' => date('Y-m-d'),
        'views' => 0
    ];

    // Prepend or Append? JS sort handled it, but let's append.
    $posts[] = $newPost;

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($posts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    flock($fp, LOCK_UN);

    echo json_encode(['success' => true, 'id' => $newId]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Could not lock file']);
}

fclose($fp);
?>