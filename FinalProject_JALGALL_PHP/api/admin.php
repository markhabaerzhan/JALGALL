<?php
// Admin panel: CRUD (Create, Read, Update, Delete) for ALL 6 tables. Only after login (api/login.php).
//
//   GET    api/admin.php?stats=1                 numbers for the dashboard
//   GET    api/admin.php?table=apartments        Read   - all rows
//   POST   api/admin.php?table=apartments        Create - new row from the form
//   PUT    api/admin.php?table=apartments&id=3   Update - change a row
//   DELETE api/admin.php?table=apartments&id=3   Delete - remove a row
//
// One file works for every table. $tables says which tables and columns are allowed,
// so nobody can send a request for another table or column.
require __DIR__ . '/db.php';
requireAdmin();   // no login -> 401

// table name => columns that the admin can fill in the form
$tables = [
    'neighborhoods' => ['name', 'description'],
    'apartments'    => ['title', 'neighborhood_id', 'address', 'rooms', 'bathrooms', 'area', 'floor', 'price',
                        'image', 'description', 'amenities', 'laundry', 'parking', 'pets', 'agent', 'available'],
    'users'         => ['username', 'email', 'birth_year', 'about', 'photo'],
    'bookings'      => ['apartment_id', 'user_id', 'phone', 'tour_date', 'comment', 'status'],
    'messages'      => ['first_name', 'last_name', 'email', 'phone', 'apartment_id', 'move_in', 'text'],
    'admins'        => ['username'],
];
// in these tables the form also has a "password" field; it is saved only as password_hash
$withPassword = ['users', 'admins'];

$method = $_SERVER['REQUEST_METHOD'];

// ---------- dashboard: how many rows in every table ----------
if (isset($_GET['stats'])) {
    $stats = [];
    foreach ($tables as $name => $columns) {
        $stats[$name] = (int) $pdo->query("SELECT COUNT(*) FROM $name")->fetchColumn();
    }
    $stats['new_bookings'] = (int) $pdo->query("SELECT COUNT(*) FROM bookings WHERE status = 'new'")->fetchColumn();
    send($stats);
}

$table = $_GET['table'] ?? '';
if (!isset($tables[$table])) {
    sendError('Unknown table', 404);
}
$columns = $tables[$table];
$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

// Takes the values from the form in the same order as the columns. Empty field -> NULL.
function formValues($columns, $data)
{
    $values = [];
    foreach ($columns as $column) {
        $value = $data[$column] ?? null;
        if (is_string($value) && trim($value) === '') {
            $value = null;
        }
        $values[] = $value;
    }
    return $values;
}

// ---------- READ ----------
if ($method === 'GET') {
    // "SELECT id, name, description FROM neighborhoods ORDER BY id"
    // (password_hash is never sent to the browser)
    $sql = 'SELECT id, ' . implode(', ', $columns) . " FROM $table ORDER BY id";
    send($pdo->query($sql)->fetchAll());
}

// ---------- CREATE ----------
if ($method === 'POST') {
    $data = readJson();
    $insertColumns = $columns;
    $values = formValues($columns, $data);

    if (in_array($table, $withPassword)) {
        if (empty($data['password']) || strlen($data['password']) < 6) {
            sendError('Password must be at least 6 characters long.');
        }
        $insertColumns[] = 'password_hash';
        $values[] = password_hash($data['password'], PASSWORD_DEFAULT);
    }

    // "INSERT INTO neighborhoods (name, description) VALUES (?, ?)"
    $questionMarks = implode(', ', array_fill(0, count($insertColumns), '?'));
    $sql = "INSERT INTO $table (" . implode(', ', $insertColumns) . ") VALUES ($questionMarks)";
    $pdo->prepare($sql)->execute($values);
    send(['message' => 'Created']);
}

// ---------- UPDATE ----------
if ($method === 'PUT') {
    if ($id === 0) {
        sendError('No id');
    }
    $data = readJson();
    // "UPDATE neighborhoods SET name = ?, description = ? WHERE id = ?"
    $sql = "UPDATE $table SET " . implode(' = ?, ', $columns) . ' = ? WHERE id = ?';
    $values = formValues($columns, $data);
    $values[] = $id;
    $pdo->prepare($sql)->execute($values);

    // a new password is optional when we edit
    if (in_array($table, $withPassword) && !empty($data['password'])) {
        $stmt = $pdo->prepare("UPDATE $table SET password_hash = ? WHERE id = ?");
        $stmt->execute([password_hash($data['password'], PASSWORD_DEFAULT), $id]);
    }
    send(['message' => 'Updated']);
}

// ---------- DELETE ----------
if ($method === 'DELETE') {
    if ($id === 0) {
        sendError('No id');
    }
    if ($table === 'admins' && $id === (int) $_SESSION['admin_id']) {
        sendError('You cannot delete your own admin account.');
    }
    $pdo->prepare("DELETE FROM $table WHERE id = ?")->execute([$id]);
    send(['message' => 'Deleted']);
}

sendError('Method not allowed', 405);
