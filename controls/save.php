<?php


require_once '../includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $fullname = $_POST['fullName'];
    $email = $_POST['email'];
    $phone = $_POST['phone'];
    $reg_date = $_POST['date'];
    $reserve_date = $_POST['reserveDate'];
    $attendance_type = $_POST['attendance'];
    $guests = $_POST['guests'];
    $hours = $_POST['hours'];
    $minutes = $_POST['minutes'];
    $ampm = $_POST['ampm'];
    $time_slot = "$hours:$minutes $ampm";

    $sql = "INSERT INTO reservations 
            (full_name, email, phone, reg_date, reserve_date, time_slot, guests, attendance_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        die("Prepare failed: " . $conn->error);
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
    echo json_encode([
        'success' => true,
        'message' => 'Reservation saved successfully!',
        'redirect' => '../public/index.php'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $stmt->error
    ]);
}

    $stmt->close();
    $conn->close();

} else {
    echo "Invalid request method.";
}
?>
