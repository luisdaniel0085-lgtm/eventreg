<?php
class Reservation {
    public $fullName;
    public $email;
    public $phone;
    public $regDate;
    public $reserveDate;
    public $timeSlot;
    public $guests;
    public $attendanceType;

    public function __construct($fullName, $email, $phone, $regDate, $reserveDate, $timeSlot, $guests) {
        $this->fullName = $fullName;
        $this->email = $email;
        $this->phone = $phone;
        $this->regDate = $regDate;
        $this->reserveDate = $reserveDate;
        $this->timeSlot = $timeSlot;
        $this->guests = $guests;
    }
}
?>