<?php
require_once '../includes/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;
$fullname = isset($_POST['fullName']) ? trim($_POST['fullName']) : '';
$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$reserve_date = isset($_POST['reserveDate']) ? trim($_POST['reserveDate']) : '';
$guests = isset($_POST['guests']) ? intval($_POST['guests']) : 1;
$hours = isset($_POST['hours']) ? $_POST['hours'] : '';
$minutes = isset($_POST['minutes']) ? $_POST['minutes'] : '';
$ampm = isset($_POST['ampm']) ? $_POST['ampm'] : '';
$attendance = isset($_POST['attendance']) ? $_POST['attendance'] : '';

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid ID']);
    exit;
}

$time_slot = trim($hours . ':' . $minutes . ' ' . $ampm);

$sql = "UPDATE reservations SET full_name = ?, email = ?, phone = ?, reserve_date = ?, time_slot = ?, guests = ?, attendance_type = ? WHERE id = ?";
$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
    exit;
}

$stmt->bind_param('sssssisi', $fullname, $email, $phone, $reserve_date, $time_slot, $guests, $attendance, $id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Reservation updated successfully.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Update failed: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
