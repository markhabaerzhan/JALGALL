<?php
// GET api/neighborhoods.php -> all neighborhoods (for the filter on the Listings page)
require __DIR__ . '/db.php';

$rows = $pdo->query('SELECT * FROM neighborhoods ORDER BY name')->fetchAll();
send($rows);
