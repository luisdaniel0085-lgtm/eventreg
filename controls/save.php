<?php
header('Content-Type: application/json');
require_once '../includes/db.php';

$response = ['success' => false, 'message' => 'Unknown error'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $fullname = isset($_POST['fullName']) ? trim($_POST['fullName']) : '';
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
    $reg_date = isset($_POST['date']) ? trim($_POST['date']) : '';
    $reserve_date = isset($_POST['reserveDate']) ? trim($_POST['reserveDate']) : '';
    $attendance_type = isset($_POST['attendance']) ? trim($_POST['attendance']) : '';
    $guests = isset($_POST['guests']) ? intval($_POST['guests']) : 1;
    $hours = isset($_POST['hours']) ? trim($_POST['hours']) : '';
    $minutes = isset($_POST['minutes']) ? trim($_POST['minutes']) : '';
    $ampm = isset($_POST['ampm']) ? trim($_POST['ampm']) : '';
    $time_slot = "$hours:$minutes $ampm";

    $sql = "INSERT INTO reservations 
            (full_name, email, phone, reg_date, reserve_date, time_slot, guests, attendance_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        $response = ['success' => false, 'message' => 'Prepare failed: ' . $conn->error];
        echo json_encode($response);
        exit();
    }

    $stmt->bind_param(
        "ssssssis", 
        $fullname, 
        $email, 
        $phone, 
        $reg_date, 
        $reserve_date, 
        $time_slot, 
        $guests, 
        $attendance_type
    );

    if ($stmt->execute()) {
        $response = ['success' => true, 'message' => 'Reservation saved successfully!', 'redirect' => '../public/index.php'];
    } else {
        $response = ['success' => false, 'message' => 'Database insert failed: ' . $stmt->error];
    }

    $stmt->close();
    $conn->close();
} else {
    $response = ['success' => false, 'message' => 'Invalid request method.'];
}

echo json_encode($response);   
