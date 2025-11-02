<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/reservation.php';

class ReservationController extends Db {

    public function addReservation(reservation $reservation) {
        $conn = $this->connect();
        $stmt = $conn->prepare("INSERT INTO reservations 
            (full_name, email, phone, reg_date, reserve_date, time_slot, guests, attendance_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("ssssssis",
            $reservation->fullName,
            $reservation->email,
            $reservation->phone,
            $reservation->regDate,
            $reservation->reserveDate,
            $reservation->timeSlot,
            $reservation->guests,
            $reservation->attendanceType
        );

        return $stmt->execute();
    }

    public function getReservations() {
        $conn = $this->connect();
        $result = $conn->query("SELECT * FROM reservations ORDER BY id DESC");
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        return $data;
    }

    public function deleteReservation($id) {
        $conn = $this->connect();
        $stmt = $conn->prepare("DELETE FROM reservations WHERE id = ?");
        $stmt->bind_param("i", $id);
        return $stmt->execute();
    }
}
?>
