<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
require_once '../includes/db.php';

if (!$conn) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$response = ['success' => false, 'message' => 'Unknown error'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $fullname = isset($_POST['fullName']) ? trim($_POST['fullName']) : '';
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
    $reg_date = isset($_POST['date']) ? trim($_POST['date']) : '';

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

    // --- CHECK FOR OVERLAPPING BOOKINGS ---
$checkSql = "SELECT COUNT(*) AS total 
             FROM reservations
             WHERE (
                 (reserve_date_start <= ? AND reserve_date_end >= ?)
                 OR (reserve_date_start <= ? AND reserve_date_end >= ?)
                 OR (reserve_date_start >= ? AND reserve_date_end <= ?)
             )
             AND (
                 (preferred_time_start <= ? AND checkout_time >= ?)
                 OR (preferred_time_start <= ? AND checkout_time >= ?)
                 OR (preferred_time_start >= ? AND checkout_time <= ?)
             )";

    $checkStmt = $conn->prepare($checkSql);
    if (!$checkStmt) {
        echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
        exit();
    }

    // Convert times to 24-hour format for accurate comparison
    function to24Hour($timeStr) {
        return date('H:i', strtotime($timeStr));
    }

    $preferred_time_start_24 = to24Hour($preferred_time_start);
    $checkout_time_24 = to24Hour($checkout_time);

    $checkStmt->bind_param(
        "ssssssssssss",
        $reserve_date_start, $reserve_date_start,
        $reserve_date_end, $reserve_date_end,
        $reserve_date_start, $reserve_date_end,
        $preferred_time_start_24, $preferred_time_start_24,
        $checkout_time_24, $checkout_time_24,
        $preferred_time_start_24, $checkout_time_24
    );

    $checkStmt->execute();
    $result = $checkStmt->get_result();
    $row = $result->fetch_assoc();

    if ($row['total'] > 0) {
        echo json_encode(['success' => false, 'message' => 'This slot is already booked. Please select another date/time.']);
        $checkStmt->close();
        $conn->close();
        exit;
    }
    $checkStmt->close();
    // --- END OVERLAP CHECK ---




    $sql = "INSERT INTO reservations 
    (full_name, email, phone, reserve_date_start, reserve_date_end, preferred_time_start, checkout_time, guests)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)";


    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
        exit();
    }

    $stmt->bind_param("sssssssi", 
    $fullname, 
    $email, 
    $phone, 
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

if (ob_get_length()) ob_clean();
echo json_encode($response);
exit;
