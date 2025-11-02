<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>EVENT REGISTRATION</title>
    <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" 
        rel="stylesheet">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container py-5">
        <!-- Header -->
        <div class="text-center mb-4">
            <h1 class="fw-bold">EVENT REGISTRATION<br>FORM</h1>
        </div>

        <!-- Form Section -->
        <div class="card shadow-sm mb-5">
            <div class="card-body">
                <form id="registrationForm" method="POST" action="../controls/save.php">
                    <div class="mb-3">
                        <label for="fullName" class="form-label">Full Name:</label>
                        <input type="text" class="form-control" id="fullName" name="fullName" required>
                    </div>

                    <div class="mb-3">
                        <label for="email" class="form-label">Email:</label>
                        <input type="email" class="form-control form-control-lg" name="email" aria-label=".form-control-lg example" required>
                    </div>

                    <div class="mb-3">
                        <label for="phone" class="form-label">Cellphone #:</label>
                        <input type="tel" class="form-control" id="phone" name="phone" required>
                    </div>

                    <div class="mb-3">
                        <label for="date" class="form-label">Date Today:</label>
                        <input type="text" class="form-control" id="date" name="date" value="<?php echo date('Y-m-d'); ?>" readonly>
                    </div>

                    <div class="mb-3">
                        <label for="reserveDate" class="form-label">Reservation Date:</label>
                        <input type="date" class="form-control" id="reserveDate" name="reserveDate" required>
                    </div>

                    <div class="mb-3">
                        <label class="form-label">Preferred Time Slot:</label>
                        <div class="d-flex gap-2">
                            <select class="form-select w-auto" id="hours" name="hours">
                                <?php for($i=1;$i<=12;$i++): 
                                    $val = str_pad($i,2,"0",STR_PAD_LEFT);
                                    $selected = $val=="12"?"selected":"";
                                ?>
                                <option value="<?= $val ?>" <?= $selected ?>><?= $val ?></option>
                                <?php endfor; ?>
                            </select>
                            <span class="align-self-center">:</span>
                            <select class="form-select w-auto" id="minutes" name="minutes">
                                <option value="00" selected>00</option>
                                <option value="15">15</option>
                                <option value="30">30</option>
                                <option value="45">45</option>
                            </select>
                            <span class="align-self-center">:</span>
                            <select class="form-select w-auto" id="ampm" name="ampm">
                                <option value="AM">AM</option>
                                <option value="PM" selected>PM</option>
                            </select>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label">Number of Guests:</label>
                        <div class="input-group w-auto">
                            <button type="button" class="btn btn-outline-secondary" onclick="decrementGuests()">-</button>
                            <input type="number" class="form-control text-center" id="guests" name="guests" value="1" min="1">
                            <button type="button" class="btn btn-outline-secondary" onclick="incrementGuests()">+</button>
                        </div>
                    </div>

                    <div class="mb-4">
                        <label class="form-label">Attendance Type:</label>
                        <div class="form-check">
                            <input type="radio" class="form-check-input" id="inPerson" name="attendance" value="In-Person" checked>
                            <label class="form-check-label" for="inPerson">In-Person</label>
                        </div>
                        <div class="form-check">
                            <input type="radio" class="form-check-input" id="online" name="attendance" value="Online">
                            <label class="form-check-label" for="online">Online</label>
                        </div>
                    </div>

                    <div class="d-flex gap-2">
                        <button type="submit" class="btn btn-primary">Book</button>
                        <button type="reset" class="btn btn-secondary">Reset</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Reservation Table -->
        <div class="card shadow-sm">
            <div class="card-header d-flex justify-content-between align-items-center">
                <h2 class="mb-0">Reservation List</h2>
                <div class="d-flex gap-2">
                    <button type="button" class="btn btn-danger">Delete</button>
                    <button type="button" class="btn btn-primary">Edit</button>
                </div>
            </div>
            <div class="card-body p-0">
                <table id="reservationTable" class="table table-striped mb-0">
                    <thead class="table-dark">
                        <tr>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Contact Number</th>
                            <th>Registration Date</th>
                            <th>Reservation Date</th>
                            <th>Time</th>
                            <th>Number of Guests</th>
                            <th>Attendance Type</th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- Data from fetch.php will load here -->
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- <script src="script.js"></script> -->
     <script type="text/javascript">
document.addEventListener('DOMContentLoaded', fetchReservations);

function fetchReservations() {
    fetch('../controls/fetch.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const tbody = document.querySelector('#reservationTable tbody');
                tbody.innerHTML = '';

                if (data.data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="8" class="text-center">No reservations found.</td></tr>';
                    return;
                }

                data.data.forEach(res => {
                    const row = `
                        <tr>
                            <td>${res.full_name}</td>
                            <td>${res.email}</td>
                            <td>${res.phone}</td>
                            <td>${res.reg_date}</td>
                            <td>${res.reserve_date}</td>
                            <td>${res.time_slot}</td>
                            <td>${res.guests}</td>
                            <td>${res.attendance_type}</td>
                        </tr>
                    `;
                    tbody.innerHTML += row;
                });
            } else {
                console.error('Fetch error:', data.message);
            }
        })
        .catch(err => console.error('Error fetching data:', err));
}

     </script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
