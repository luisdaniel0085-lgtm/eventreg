<?php
header('Content-Type: application/json');
// use the project's db include which defines $conn
require_once __DIR__ . '/../includes/db.php';

$response = ['success' => false, 'message' => 'Unknown error'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
    $full_name = isset($_POST['full_name']) ? trim($_POST['full_name']) : '';
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
    $reserve_date = isset($_POST['reserve_date']) ? trim($_POST['reserve_date']) : '';
    $time_slot = isset($_POST['time_slot']) ? trim($_POST['time_slot']) : '';
    $guests = isset($_POST['guests']) ? intval($_POST['guests']) : 1;
    $attendance_type = isset($_POST['attendance_type']) ? trim($_POST['attendance_type']) : '';

if ($id > 0) {
    $stmt = $conn->prepare(
        "UPDATE reservations SET full_name = ?, email = ?, phone = ?, reserve_date = ?, time_slot = ?, guests = ?, attendance_type = ? WHERE id = ?"
    );

    if (!$stmt) {
        $response = ['success' => false, 'message' => 'Prepare failed: ' . $conn->error];
        echo json_encode($response);
        exit;
    }

    // types: s s s s s i s i  (guests=int, id=int)
    $stmt->bind_param('sssssisi', $full_name, $email, $phone, $reserve_date, $time_slot, $guests, $attendance_type, $id);

    if ($stmt->execute()) {
        $response = ['success' => true, 'message' => 'Reservation updated successfully!'];
    } else {
        $response = ['success' => false, 'message' => 'Database update failed: ' . $stmt->error];
    }
    
    $stmt->close();
} else {
    $response = ['success' => false, 'message' => 'Missing or invalid ID.'];
}
} else {
    $response = ['success' => false, 'message' => 'Invalid request method.'];
}

echo json_encode($response);