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
    // accept either range start/end or a single reserve_date (backwards compatibility)
    $reserve_date_start = isset($_POST['reserveDateStart']) ? trim($_POST['reserveDateStart']) : (isset($_POST['reserve_date']) ? trim($_POST['reserve_date']) : '');
    $reserve_date_end = isset($_POST['reserveDateEnd']) ? trim($_POST['reserveDateEnd']) : (isset($_POST['reserve_date']) ? trim($_POST['reserve_date']) : '');
    $preferred_time_start = isset($_POST['preferred_time_start']) ? trim($_POST['preferred_time_start']) : '';
    $checkout_time = isset($_POST['checkout_time']) ? trim($_POST['checkout_time']) : '';
    $guests = isset($_POST['guests']) ? intval($_POST['guests']) : 1;

    if ($id > 0) {
        $stmt = $conn->prepare(
            "UPDATE reservations SET full_name = ?, email = ?, phone = ?, reserve_date_start = ?, reserve_date_end = ?, preferred_time_start = ?, checkout_time = ?, guests = ? WHERE id = ?"
        );

        if (!$stmt) {
            $response = ['success' => false, 'message' => 'Prepare failed: ' . $conn->error];
            echo json_encode($response);
            exit;
        }

        // types: 7 strings then 2 integers (guests, id)
        $stmt->bind_param('sssssssii', $full_name, $email, $phone, $reserve_date_start, $reserve_date_end, $preferred_time_start, $checkout_time, $guests, $id);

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