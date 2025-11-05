<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>EVENT REGISTRATION</title>
    <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" 
        rel="stylesheet">
    <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css"
        rel="stylesheet">

</head>
<body>
<style>
body {
  min-height: 100vh;
  background: radial-gradient(circle, #7ae9f121, #92eef583);
  background-attachment: fixed;
}
</style>

<header class="mb-4">
  <nav class="navbar navbar-expand-sm bg-white navbar-light justify-content-between align-items-center p-4 mx-auto">
          <h5 class="mb-0 ms-5 fw-bold fs-3" style="color: #4999ce;" > <i class="bi bi-calendar2-event"></i> Event Place Management</h5>
        </div>

        <div class="d-flex gap-2 me-5">
          <button id="showFormBtn" class="btn btn-primary d-flex align-items-center" type="button">
            <i class="bi bi-plus-circle me-2"></i> New Reservation
          </button>
          <button id="showTableBtn" class="btn btn-outline-secondary d-flex align-items-center" type="button">
            <i class="bi bi-list me-2"></i> View Reservations
          </button>
        </div>
      </div>
    </div>
  </div>
  </nav>
</header>
    <div id="reservationFormContainer" class="container">
        <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
        <div class="text-center mb-4">
    </div>

        <div class="card mb-5">
            <div class="card-body" style="box-shadow: 0 10px 40px rgba(0,0,0,0.1);">

                <form id="registrationForm" method="POST" action="../controls/save.php">
                    <h1 class="text-center" style="color: #4999ce;">Reservation</h1>
                    <p class="text-center" style="color: #64748b8a;">Reserve your slot now!</p>
                    <div class="mb-3">
                        <label for="fullName" class="form-label"><i class="bi bi-person"></i> Full Name:</label>
                        <input type="text" class="form-control" id="fullName" placeholder = "Enter your name" name="fullName" required>
                    </div>

                    <div class="mb-3">
                        <label for="email" class="form-label"><i class="bi bi-envelope"></i> Email:</label>
                        <input type="email" class="form-control" placeholder = "Enter your email" name="email" aria-label=".form-control-lg example" required>
                    </div>

                    <div class="mb-3">
                        <label for="phone" class="form-label"><i class="bi bi-phone"></i> Cellphone Number:</label>
                        <input type="tel" class="form-control" placeholder = "Enter your phone number" id="phone" name="phone" required>
                    </div>

                    <div class="mb-3 position-relative">
                        <label for="reserveDateDisplay" class="form-label"><i class="bi bi-calendar-event"></i> Reservation Date</label>

                        <!-- Visible, readonly display for selected range -->
                        <div class="input-group">
                            <input type="text" id="reserveDateDisplay" class="form-control" placeholder="Select Dates" aria-label="Reservation date range" readonly>
                            <button class="btn btn-outline-secondary" id="clearRangeBtn" type="button" title="Clear dates">Clear</button>
                        </div>

                        <!-- Hidden fields: start, end, and legacy single reserveDate (backwards compatibility) -->
                        <input type="hidden" id="reserveDateStart" name="reserveDateStart">
                        <input type="hidden" id="reserveDateEnd" name="reserveDateEnd">
                        <input type="hidden" id="reserveDate" name="reserveDate">

                        <!-- Date picker popup (built with Bootstrap classes) -->
                        <div id="datePickerPopup" class="card shadow-sm p-2 mt-2 d-none" style="width:320px;">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <div>
                                    <button type="button" class="btn btn-sm btn-outline-secondary me-1" id="prevMonthBtn" aria-label="Previous month">&lt;</button>
                                    <button type="button" class="btn btn-sm btn-outline-secondary" id="nextMonthBtn" aria-label="Next month">&gt;</button>
                                </div>
                                <div id="monthLabel" class="fw-medium"></div>
                            <div></div>
                        </div>
                            <div id="calendarGrid" class="table-responsive">
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label"><i class="bi bi-clock"></i> Preferred Time Start:</label>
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
                        <label class="form-label"><i class="bi bi-clock-fill"></i> Check Out Time:</label>
                        <div class="d-flex gap-2">
                            <select class="form-select w-auto" id="checkoutHours" name="checkoutHours">
                                <?php for($i=1;$i<=12;$i++): 
                                    $val = str_pad($i,2,"0",STR_PAD_LEFT);
                                    $selected = $val=="2"?"selected":"";
                                ?>
                                <option value="<?= $val ?>" <?= $selected ?>><?= $val ?></option>
                                <?php endfor; ?>
                            </select>
                            <span class="align-self-center">:</span>
                            <select class="form-select w-auto" id="checkoutMinutes" name="checkoutMinutes">
                                <option value="00" selected>00</option>
                                <option value="15">15</option>
                                <option value="30">30</option>
                                <option value="45">45</option>
                            </select>
                            <span class="align-self-center">:</span>
                            <select class="form-select w-auto" id="checkoutAmpm" name="checkoutAmpm">
                                <option value="AM">AM</option>
                                <option value="PM" selected>PM</option>
                            </select>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label"><i class="bi bi-people-fill"></i> Number of Guests:</label>
                        <div class="input-group w-auto">
                            
                            <input type="number" class="form-control" placeholder = "How many guests?" id="guests" name="guests" min="1">
                        </div>
                    </div>

                    <div class="d-flex gap-2">
                        <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;">Reserve Now</button>

                        <button type="reset" class="btn btn-secondary">Reset</button>
                    </div>
                </form>
            </div>
            </div>
            </div>
        </div>
    </div>

<div id="reservationTableContainer" class="table-container-fluid px-4 d-none">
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
                        <th>Preferred Time Start</th>
                        <th>Check Out Time</th>
                        <th>Number of Guests</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                
                </tbody>
            </table>
        </div>
    </div>


<div class="modal fade" id="editModal" tabindex="-1" data-bs-backdrop="static" aria-labelledby="editModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="editModalLabel">Edit Reservation</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        <form id="editForm">
          <input type="hidden" id="editId" name="id">
                    <input type="hidden" id="editReserveDateStart" name="reserveDateStart">
                    <input type="hidden" id="editReserveDateEnd" name="reserveDateEnd">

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

                    <div class="mb-3 position-relative">
                        <label for="editReserveDateDisplay" class="form-label">Reservation Date</label>
                        <div class="input-group">
                                <input type="text" id="editReserveDateDisplay" class="form-control" placeholder="Select Dates" aria-label="Edit reservation date range" readonly>
                                <button class="btn btn-outline-secondary" id="editClearRangeBtn" type="button" title="Clear dates">Clear</button>
                        </div>
                        <!-- existing hidden fields editReserveDateStart/editReserveDateEnd will be used -->
                        <div id="editDatePickerPopup" class="card shadow-sm p-2 mt-2 d-none" style="width:320px;">
                                <div class="d-flex justify-content-between align-items-center mb-2">
                                        <div>
                                                <button type="button" class="btn btn-sm btn-outline-secondary me-1" id="editPrevMonthBtn" aria-label="Previous month">&lt;</button>
                                                <button type="button" class="btn btn-sm btn-outline-secondary" id="editNextMonthBtn" aria-label="Next month">&gt;</button>
                                        </div>
                                        <div id="editMonthLabel" class="fw-medium"></div>
                                        <div></div>
                                </div>
                                <div id="editCalendarGrid" class="table-responsive"></div>
                        </div>
                    </div>
          <div class="mb-3">
            <label class="form-label">Preferred Time Start</label>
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
            <label class="form-label">Check Out Time</label>
            <div class="d-flex gap-2">
                <select id="editCheckoutHours" class="form-select w-auto"></select>
                <span>:</span>
                <select id="editCheckoutMinutes" class="form-select w-auto">
                <option value="00">00</option>
                <option value="15">15</option>
                <option value="30">30</option>
                <option value="45">45</option>
                </select>
                <select id="editCheckoutAmpm" class="form-select w-auto">
                <option value="AM">AM</option>
                <option value="PM">PM</option>
                </select>
            </div>
        </div>
          <div class="mb-3">
            <label for="editGuests" class="form-label">Number of Guests</label>
            <input type="number" id="editGuests" name="guests" class="form-control" min="1" required>
            </div>
          <button type="button" id="saveEditBtn" class="btn btn-primary w-100">Save Changes</button>

        </form>
    </div>
    </div>
</div>
</div>
</div>
<footer>
    Need Help? Agoy!
</footer>
    <script src="script.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/js/bootstrap.bundle.min.js" integrity="sha384-kenU1KFdBIe4zVF0s0G1M5b4hcpxyD9F7jL+jjXkk+Q2h455rYXK/7HAuoJl+0I4" crossorigin="anonymous"></script>
</body>
</html>