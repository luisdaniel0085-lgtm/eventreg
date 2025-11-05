<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/reservation.php';

class ReservationController extends Db {

    public function addReservation(reservation $reservation) {
        $conn = $this->connect();
        // Insert now expects reserve_date_start and reserve_date_end instead of single reserve_date and attendance_type
        $stmt = $conn->prepare("INSERT INTO reservations 
            (full_name, email, phone, reg_date, reserve_date_start, reserve_date_end, time_slot, guests)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("sssssssi",
            $reservation->fullName,
            $reservation->email,
            $reservation->phone,
            $reservation->regDate,
            // if reservation object only has reserveDate, write it to both start and end
            $reservation->reserveDate,
            $reservation->reserveDate,
            $reservation->timeSlot,
            $reservation->guests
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
