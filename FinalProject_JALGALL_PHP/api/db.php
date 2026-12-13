<?php
// Common file for all API files: connection to the MySQL database + helper functions.
// Every api/*.php file starts with: require __DIR__ . '/db.php';

// All answers of our API are JSON
header('Content-Type: application/json; charset=utf-8');

// ---------- settings of the MySQL server from XAMPP ----------
// XAMPP default: user "root" without a password. Change here if yours is different.
$dbHost = '127.0.0.1';
$dbUser = 'root';
$dbPassword = '';
$dbName = getenv('JALGALL_DB') ?: 'jalgall';   // tests use their own database "jalgall_test"

// Sends data as JSON with an HTTP status (200 = OK, 400 = bad data, 404 = not found) and stops the script
function send($data, $status = 200)
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// Sends an error: {"error": "..."}
function sendError($message, $status = 400)
{
    send(['error' => $message], $status);
}

// Reads the JSON that JavaScript sent with fetch(..., { body: JSON.stringify(...) })
function readJson()
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

// Email check: text@text.text (the same rule as in JavaScript)
function isEmail($email)
{
    return is_string($email) && preg_match('/^[^@\s]+@[^@\s]+\.[^@\s]+$/', trim($email)) === 1;
}

// If MySQL is not started or a database rule is broken (FOREIGN KEY, UNIQUE, NOT NULL),
// the browser gets a clear error message instead of a PHP crash.
// The numbers are MySQL error codes.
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

// PDO = PHP Data Objects, the standard way to work with a database in PHP
$pdo = new PDO("mysql:host=$dbHost;charset=utf8mb4", $dbUser, $dbPassword, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,        // SQL error -> exception
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,   // rows as ['title' => '...']
]);
$pdo->exec("SET SESSION sql_mode = 'STRICT_ALL_TABLES'"); // wrong values -> error, not silently 0

// First start: create the database, the 5 tables and the sample data.
// (You can also do it by hand in phpMyAdmin: Import -> schema.sql, then sample-data.sql)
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
