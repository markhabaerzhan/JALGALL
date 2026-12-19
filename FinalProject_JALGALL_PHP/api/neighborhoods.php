<?php
require __DIR__ . '/db.php';

$rows = $pdo->query('SELECT * FROM neighborhoods ORDER BY name')->fetchAll();
send($rows);
