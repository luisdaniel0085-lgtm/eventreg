<?php
require_once '../includes/db.php';

$db = new Db();
$conn = $db->connect();

if ($conn) {
    echo "✅ Connected successfully!";
} else {
    echo "❌ Connection failed!";
}
?>
