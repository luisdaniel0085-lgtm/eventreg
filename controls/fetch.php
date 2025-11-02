<?php
require_once '../includes/db.php';

header('Content-Type: application/json');

try {
    // Prepare your SQL query
    $stmt = $conn->prepare("SELECT * FROM reservations ORDER BY id DESC");

    if (!$stmt) {
        throw new Exception("Query preparation failed: " . $conn->error);
    }

    $stmt->execute();
    $result = $stmt->get_result();

    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }

    echo json_encode(['success' => true, 'data' => $data]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
