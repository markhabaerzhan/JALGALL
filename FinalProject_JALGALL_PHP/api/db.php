<?php

header('Content-Type: application/json; charset=utf-8');


$dbHost = '127.0.0.1';
$dbUser = 'root';
$dbPassword = '';
$dbName = getenv('JALGALL_DB') ?: 'jalgall';   // tests use their own database "jalgall_test"

function send($data, $status = 200)
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function sendError($message, $status = 400)
{
    send(['error' => $message], $status);
}

function readJson()
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

function isEmail($email)
{
    return is_string($email) && preg_match('/^[^@\s]+@[^@\s]+\.[^@\s]+$/', trim($email)) === 1;
}


set_exception_handler(function ($e) {
    $code = $e instanceof PDOException ? (int) ($e->errorInfo[1] ?? $e->getCode()) : 0;

    if ($code === 2002 || $code === 1045) {
        sendError('Cannot connect to MySQL. Start MySQL in the XAMPP Control Panel '
                . 'and check the settings in api/db.php.', 500);
    }
    if ($code === 1451 || $code === 1452) {
        sendError('This record is linked to another table (for example, an apartment that has bookings), '
                . 'or the selected linked record does not exist.');
    }
    if ($code === 1062) {
        sendError('A record with this value already exists (for example, the same email).');
    }
    if ($code === 1048 || $code === 1364) {
        sendError('Please fill in all required fields.');
    }
    if ($code === 1366 || $code === 1265 || $code === 1292) {
        sendError('Please check the values: numbers and dates must be correct.');
    }
    sendError('Server error: ' . $e->getMessage(), 500);
});

$pdo = new PDO("mysql:host=$dbHost;charset=utf8mb4", $dbUser, $dbPassword, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
$pdo->exec("SET SESSION sql_mode = 'STRICT_ALL_TABLES'"); // wrong values -> error, not silently 0


$pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbName` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci");
$pdo->exec("USE `$dbName`");

$hasApartments = (bool) $pdo->query("SHOW TABLES LIKE 'apartments'")->fetch();
$hasAdmins = (bool) $pdo->query("SHOW TABLES LIKE 'admins'")->fetch();
if ($hasApartments && !$hasAdmins) {
    sendError('The database "jalgall" is from an old version of the project. '
            . 'Delete it in phpMyAdmin (Operations -> Drop the database) and reload the page.', 500);
}
if (!$hasApartments) {
    $pdo->exec(file_get_contents(__DIR__ . '/../database/schema.sql'));
}
$count = (int) $pdo->query('SELECT COUNT(*) FROM apartments')->fetchColumn();
if ($count === 0) {
    $pdo->exec(file_get_contents(__DIR__ . '/../database/sample-data.sql'));
}

// Admin pages call this function: without a login the script stops with status 401.
// $_SESSION keeps data on the server between requests; the browser keeps only a cookie with the session id.
function requireAdmin()
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    if (empty($_SESSION['admin'])) {
        sendError('Please log in as administrator.', 401);
    }
}
