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
        <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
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
                        <label for="phone" class="form-label">Cellphone Number:</label>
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
                        <button type="submit" class="btn btn-success">Submit</button>
                        <button type="reset" class="btn btn-primary">Reset</button>
                    </div>
                </form>
            </div>
            </div>
            </div>
        </div>

</div> <!-- closes container for the form -->

<div class="table-container-fluid px-4">
    <div class="card shadow-sm">
        <div class="card-header d-flex justify-content-between align-items-center">
            <h2 class="text-center">Reservation List</h2>
        </div>
        <div class="card-body p-0">
            <table id="reservationTable" class="table table-striped w-90 text-center">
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
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Data here -->
                </tbody>
            </table>
        </div>
    </div>
</div>

<!-- MODAL -->
<div class="modal fade" id="editModal" tabindex="-1" aria-labelledby="editModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="editModalLabel">Edit Reservation</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        <form id="editForm">
          <input type="hidden" id="editId" name="id">

          <div class="mb-3">
            <label for="editFullName" class="form-label">Full Name</label>
            <input type="text" id="editFullName" name="full_name" class="form-control" required>
          </div>

          <div class="mb-3">
            <label for="editEmail" class="form-label">Email</label>
            <input type="email" id="editEmail" name="email" class="form-control" required>
          </div>

          <div class="mb-3">
            <label for="editPhone" class="form-label">Phone</label>
            <input type="text" id="editPhone" name="phone" class="form-control" required>
          </div>

          <div class="mb-3">
            <label for="editReserveDate" class="form-label">Reservation Date</label>
            <input type="date" id="editReserveDate" name="reserve_date" class="form-control" required>
          </div>
          <div class="mb-3">
            <label class="form-label">Time Slot</label>
            <div class="d-flex gap-2">
                <select id="editHours" class="form-select w-auto"></select>
                <span>:</span>
                <select id="editMinutes" class="form-select w-auto">
                <option value="00">00</option>
                <option value="15">15</option>
                <option value="30">30</option>
                <option value="45">45</option>
                </select>
                <select id="editAmpm" class="form-select w-auto">
                <option value="AM">AM</option>
                <option value="PM">PM</option>
                </select>
            </div>
        </div>
          <div class="mb-3">
            <label for="editGuests" class="form-label">Number of Guests</label>
            <input type="number" id="editGuests" name="guests" class="form-control" min="1" required>
          </div>

          <div class="mb-3">
            <label class="form-label">Attendance Type</label>
            <div>
                <input type="radio" id="editInPerson" name="attendance" value="In-Person">
                <label for="editInPerson">In-Person</label>
                <input type="radio" id="editOnline" name="attendance" value="Online">
                <label for="editOnline">Online</label>
            </div>
            </div>


          <button type="button" id="saveEditBtn" class="btn btn-primary w-100">Save Changes</button>

        </form>
      </div>
    </div>
  </div>
</div>



    <script src="script.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
