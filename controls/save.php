<?php
header('Content-Type: application/json');
require_once '../includes/db.php';

$response = ['success' => false, 'message' => 'Unknown error'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $fullname = isset($_POST['fullName']) ? trim($_POST['fullName']) : '';
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
    $reg_date = isset($_POST['date']) ? trim($_POST['date']) : '';
    // accept range values; prefer reserveDateStart/reserveDateEnd, fallback to reserveDate for backward compatibility
    $reserve_date_start = isset($_POST['reserveDateStart']) ? trim($_POST['reserveDateStart']) : (isset($_POST['reserveDate']) ? trim($_POST['reserveDate']) : '');
    $reserve_date_end = isset($_POST['reserveDateEnd']) ? trim($_POST['reserveDateEnd']) : (isset($_POST['reserveDate']) ? trim($_POST['reserveDate']) : '');
    $guests = isset($_POST['guests']) ? intval($_POST['guests']) : 1;
    $hours = isset($_POST['hours']) ? trim($_POST['hours']) : '';
    $minutes = isset($_POST['minutes']) ? trim($_POST['minutes']) : '';
    $ampm = isset($_POST['ampm']) ? trim($_POST['ampm']) : '';
    $preferred_time_start = "$hours:$minutes $ampm";
    
    $checkoutHours = isset($_POST['checkoutHours']) ? trim($_POST['checkoutHours']) : '';
    $checkoutMinutes = isset($_POST['checkoutMinutes']) ? trim($_POST['checkoutMinutes']) : '';
    $checkoutAmpm = isset($_POST['checkoutAmpm']) ? trim($_POST['checkoutAmpm']) : '';
    $checkout_time = "$checkoutHours:$checkoutMinutes $checkoutAmpm";

    // Insert into reserve_date_start and reserve_date_end (make sure your DB has these columns)
    $sql = "INSERT INTO reservations 
        (full_name, email, phone, reg_date, reserve_date_start, reserve_date_end, preferred_time_start, checkout_time, guests)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        $response = ['success' => false, 'message' => 'Prepare failed: ' . $conn->error];
        echo json_encode($response);
        exit();
    }

    $stmt->bind_param(
        "ssssssssi", 
        $fullname, 
        $email, 
        $phone, 
        $reg_date, 
        $reserve_date_start, 
        $reserve_date_end, 
        $preferred_time_start, 
        $checkout_time,
        $guests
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
