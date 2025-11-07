<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../includes/db.php';

$response = ['success' => false, 'message' => 'Unknown error'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = isset($_POST['id']) ? intval($_POST['id']) : 0;

    if ($id <= 0) {
        echo json_encode(['success' => false, 'message' => 'Missing or invalid ID.']);
        exit;
    }

    // Fetch current reservation to use as fallback
    $currentRes = $conn->query("SELECT * FROM reservations WHERE id = $id")->fetch_assoc();
    if (!$currentRes) {
        echo json_encode(['success' => false, 'message' => 'Reservation not found.']);
        exit;
    }

    // Use POSTed values if provided, otherwise fallback to current DB values
    $full_name = isset($_POST['full_name']) && trim($_POST['full_name']) !== '' ? trim($_POST['full_name']) : $currentRes['full_name'];
    $email = isset($_POST['email']) && trim($_POST['email']) !== '' ? trim($_POST['email']) : $currentRes['email'];
    $phone = isset($_POST['phone']) && trim($_POST['phone']) !== '' ? trim($_POST['phone']) : $currentRes['phone'];
    $reserve_date_start = isset($_POST['reserveDateStart']) && trim($_POST['reserveDateStart']) !== '' ? trim($_POST['reserveDateStart']) : $currentRes['reserve_date_start'];
    $reserve_date_end = isset($_POST['reserveDateEnd']) && trim($_POST['reserveDateEnd']) !== '' ? trim($_POST['reserveDateEnd']) : $currentRes['reserve_date_end'];
    $preferred_time_start = isset($_POST['preferred_time_start']) && trim($_POST['preferred_time_start']) !== '' ? trim($_POST['preferred_time_start']) : $currentRes['preferred_time_start'];
    $checkout_time = isset($_POST['checkout_time']) && trim($_POST['checkout_time']) !== '' ? trim($_POST['checkout_time']) : $currentRes['checkout_time'];
    $guests = isset($_POST['guests']) && intval($_POST['guests']) > 0 ? intval($_POST['guests']) : $currentRes['guests'];

    // Prepare and execute update
    $stmt = $conn->prepare(
        query: "UPDATE reservations 
         SET full_name = ?, email = ?, phone = ?, reserve_date_start = ?, reserve_date_end = ?, preferred_time_start = ?, checkout_time = ?, guests = ? 
         WHERE id = ?"
    );

    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
        exit;
    }

    $stmt->bind_param(
        'sssssssii', 
        $full_name, 
        $email, 
        $phone, 
        $reserve_date_start, 
        $reserve_date_end, 
        $preferred_time_start, 
        $checkout_time, 
        $guests, 
        $id
    );

    if ($stmt->execute()) {
        $response = ['success' => true, 'message' => 'Reservation updated successfully!'];
    } else {
        $response = ['success' => false, 'message' => 'Database update failed: ' . $stmt->error];
    }

    $stmt->close();
} else {
    $response = ['success' => false, 'message' => 'Invalid request method.'];
}

echo json_encode($response);
