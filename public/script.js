document.addEventListener('DOMContentLoaded', fetchReservations);

function fetchReservations() {
    fetch('../controls/fetch.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const tbody = document.querySelector('#reservationTable tbody');
                tbody.innerHTML = '';

                if (data.data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="9" class="text-center">No reservations found.</td></tr>';
                    return;
                }

                data.data.forEach(res => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                    <td>${escapeHtml(res.full_name)}</td>
                    <td>${escapeHtml(res.email)}</td>
                    <td>${escapeHtml(res.phone)}</td>
                    <td>${escapeHtml(res.reg_date)}</td>
                    <td>${escapeHtml(res.reserve_date)}</td>
                    <td>${escapeHtml(res.time_slot)}</td>
                    <td>${escapeHtml(res.guests)}</td>
                    <td>${escapeHtml(res.attendance_type)}</td>
                    <td>
                        <div class="d-flex gap-2">
                        <button 
                            type="button" 
                            class="btn btn-primary btn-sm editBtn" 
                            data-bs-toggle="modal" 
                            data-bs-target="#editModal"
                            data-id="${res.id}"
                            data-full_name="${escapeAttr(res.full_name)}"
                            data-email="${escapeAttr(res.email)}"
                            data-phone="${escapeAttr(res.phone)}"
                            data-reserve_date="${escapeAttr(res.reserve_date)}"
                            data-time_slot="${escapeAttr(res.time_slot)}"
                            data-guests="${escapeAttr(res.guests)}"
                            data-attendance_type="${escapeAttr(res.attendance_type)}">
                            Edit
                                </button>
                                <button class="btn btn-sm btn-danger btn-delete" data-id="${res.id}">Delete</button>
                                </td>
                                </div>          
                    `;
                    tbody.appendChild(row);
                });
            } else {
                console.error('Fetch error:', data.message);
            }
        })
        .catch(err => console.error('Error fetching data:', err));
}

function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, '&quot;');
}

document.addEventListener('click', function(e) {
    const editBtn = e.target.closest('.editBtn');
    const delBtn = e.target.closest('.btn-delete');

    if (editBtn) {
        openEditModal(editBtn.dataset);
    }

    if (delBtn) {
        const id = delBtn.dataset.id;
        if (confirm('Are you sure you want to delete this reservation?')) {
            deleteReservation(id);
        }
    }
});

function openEditModal(dataset) {
    populateHourOptions();

    document.getElementById('editId').value = dataset.id || '';
    document.getElementById('editFullName').value = dataset.full_name || '';
    document.getElementById('editEmail').value = dataset.email || '';
    document.getElementById('editPhone').value = dataset.phone || '';

    if (dataset.reserve_date) {
        document.getElementById('editReserveDate').value = dataset.reserve_date;
    }

    // parse time_slot which is expected like "hh:mm AM"
    if (dataset.time_slot) {
        const parts = dataset.time_slot.split(' ');
        const time = parts[0] || '';
        const ampm = parts[1] || '';
        const [hh, mm] = time.split(':');
        if (hh) document.getElementById('editHours').value = hh;
        if (mm) document.getElementById('editMinutes').value = mm;
        if (ampm) document.getElementById('editAmpm').value = ampm;
    }
        if (dataset.attendance_type === 'Online') {
            document.getElementById('editOnline').checked = true;
        } else {
            document.getElementById('editInPerson').checked = true;
        }

    const modalEl = document.getElementById('editModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}

function populateHourOptions() {
    const sel = document.getElementById('editHours');
    if (sel.options.length > 0) return; // already populated
    for (let i = 1; i <= 12; i++) {
        const val = String(i).padStart(2, '0');
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        sel.appendChild(opt);
    }
}

function deleteReservation(id) {
    fetch('../controls/delete.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'id=' + encodeURIComponent(id)
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            alert(' ' + data.message);
            fetchReservations();
        } else {
            alert('Delete failed: ' + data.message);
        }
    })
    .catch(err => {
        alert('Error deleting reservation: ' + err);
    });
}

// Save edit button
document.getElementById('saveEditBtn').addEventListener('click', function (e) {
    e.preventDefault(); // 🔹 prevent form from submitting the default way

    const form = document.getElementById('editForm');
    const fd = new FormData(form);

    // include the hidden ID field manually if not inside the form
    const editId = document.getElementById('editId').value;
    fd.append('id', editId);

    // Build time_slot and attendance_type to match server expectations
    const hh = document.getElementById('editHours').value || '';
    const mm = document.getElementById('editMinutes').value || '';
    const ampm = document.getElementById('editAmpm').value || '';
    const timeSlot = `${hh}:${mm} ${ampm}`.trim();
    fd.append('time_slot', timeSlot);

    // server expects attendance_type; form radio uses name "attendance"
    const attendanceEl = document.querySelector('#editForm input[name="attendance"]:checked');
    const attendanceValue = attendanceEl ? attendanceEl.value : '';
    fd.append('attendance_type', attendanceValue);

    fetch('../controls/update.php', {
        method: 'POST',
        body: fd
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            alert(data.message);

            // hide the modal and remove backdrop
            const modalEl = document.getElementById('editModal');
            let modal = bootstrap.Modal.getInstance(modalEl);
            
            // If no instance exists, create one
            if (!modal) {
                modal = new bootstrap.Modal(modalEl);
            }
            
            // Function to clean up backdrop and restore scrolling
            const cleanupModal = () => {
                const backdrop = document.querySelector('.modal-backdrop');
                if (backdrop) {
                    backdrop.remove();
                }
                // Remove modal-open class from body
                document.body.classList.remove('modal-open');
                // Remove inline styles to restore default scrolling
                document.body.style.removeProperty('overflow');
                document.body.style.removeProperty('padding-right');
            };
            
            // Listen for modal hidden event to ensure cleanup after animation
            modalEl.addEventListener('hidden.bs.modal', cleanupModal, { once: true });
            
            // Hide the modal
            modal.hide();
            
            // Fallback cleanup in case event doesn't fire
            setTimeout(cleanupModal, 350);

            // refresh your table
            fetchReservations();
        } else {
            alert('Update failed: ' + data.message);
        }
    })
    .catch(err => alert('Error updating reservation: ' + err));
});


// COUNTER
function incrementGuests() {
    const guestInput = document.getElementById('guests');
    guestInput.value = parseInt(guestInput.value) + 1;
}

function decrementGuests() {
    const guestInput = document.getElementById('guests');
    if (parseInt(guestInput.value) > 1) {
        guestInput.value = parseInt(guestInput.value) - 1;
    }
}

document.getElementById('guests').addEventListener('input', function() {
    let value = parseInt(this.value);
    if (isNaN(value) || value < 1) {
        this.value = 1;
    }
});

function setTodayDate() {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    document.getElementById('date').value = formattedDate;
}

document.getElementById('registrationForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(this);

    // Add time data manually
    const hours = document.getElementById('hours').value;
    const minutes = document.getElementById('minutes').value;
    const ampm = document.getElementById('ampm').value;

    formData.append('hours', hours);
    formData.append('minutes', minutes);
    formData.append('ampm', ampm);
    formData.append('guests', document.getElementById('guests').value);

    fetch('../controls/save.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('✅ ' + data.message);
            window.location.href = data.redirect; // Redirect here
        } else {
            alert('❌ Error saving reservation.\nDetails: ' + data.message);
        }
    })
    .catch(error => {
        alert('❌ Error saving reservation.\nDetails: ' + error);
    });
});

window.onload = function() {
    setTodayDate();
    fetchReservations(); 
};
