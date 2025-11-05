// Initialize page when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing...');
    
    // Initialize the view toggles first
    initializeViewToggles();
    
    // Only set today's date if we're showing the form (has the date field)
    const formContainer = document.getElementById('reservationFormContainer');
    if (formContainer && formContainer.style.display !== 'none') {
        setTodayDate();
    }
    
    // Always fetch reservations in background
    fetchReservations();
});

// View toggle functionality
function initializeViewToggles() {
    console.log('Setting up view toggles...');
    
    // Get all required elements
    const formBtn = document.getElementById('showFormBtn');
    const tableBtn = document.getElementById('showTableBtn');
    const formView = document.getElementById('reservationFormContainer');
    const tableView = document.getElementById('reservationTableContainer');
    
    // Verify all elements exist
    if (!formBtn || !tableBtn || !formView || !tableView) {
        console.error('Missing required elements for view toggle:', {
            formBtn: !!formBtn,
            tableBtn: !!tableBtn,
            formView: !!formView,
            tableView: !!tableView
        });
        return;
    }
    
    console.log('Found all required elements, setting up click handlers');
    
    // Helper to toggle visibility
    function toggleViews(showForm) {
        console.log(showForm ? 'Showing form view' : 'Showing table view');
        
            // Toggle form visibility
            if (showForm) {
                formView.style.display = 'block';
                tableView.style.display = 'none';
            } else {
                formView.style.display = 'none';
                tableView.style.display = 'block';
                console.log('Table container:', tableView);
                console.log('Table display:', tableView.style.display);
            }
        
        // Update button states
        formBtn.className = showForm 
            ? 'btn btn-primary d-flex align-items-center' 
            : 'btn btn-outline-secondary d-flex align-items-center';
        tableBtn.className = showForm 
            ? 'btn btn-outline-secondary d-flex align-items-center' 
            : 'btn btn-primary d-flex align-items-center';
        
        // Additional actions
        if (showForm) {
            setTodayDate();
        } else {
            fetchReservations();
            // Ensure table is visible
            tableView.style.opacity = '1';
            tableView.style.visibility = 'visible';
        }
    }
    
    // Set up click handlers
    formBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Form button clicked');
        toggleViews(true);
    });
    
    tableBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Table button clicked');
        toggleViews(false);
    });
    
    // Set initial view (show form, hide table)
    console.log('Setting initial view');
    toggleViews(true);
}

function fetchReservations() {
    fetch('../controls/fetch.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const tbody = document.querySelector('#reservationTable tbody');
                tbody.innerHTML = '';

                if (data.data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="11" class="text-center">No reservations found.</td></tr>';
                    return;
                }

                data.data.forEach(res => {
                    const row = document.createElement('tr');
                    // format reservation date: prefer reserve_date_start/end if present
                    let reserveDisplay = '';
                    if (res.reserve_date_start) {
                        reserveDisplay = res.reserve_date_start;
                        if (res.reserve_date_end && res.reserve_date_end !== res.reserve_date_start) {
                            reserveDisplay = `${res.reserve_date_start} — ${res.reserve_date_end}`;
                        }
                    } else {
                        reserveDisplay = res.reserve_date || '';
                    }

                    row.innerHTML = `
                    <td>${escapeHtml(res.full_name)}</td>
                    <td>${escapeHtml(res.email)}</td>
                    <td>${escapeHtml(res.phone)}</td>
                    <td>${escapeHtml(res.reg_date)}</td>
                    <td>${escapeHtml(reserveDisplay)}</td>
                    <td>${escapeHtml(res.preferred_time_start || res.time_slot || '')}</td>
                    <td>${escapeHtml(res.checkout_time || '')}</td>
                    <td>${escapeHtml(res.guests)}</td>
                    <td class="actions-cell">
                        <div class="d-flex gap-2 justify-content-center">
                            <button 
                                type="button" 
                                class="btn btn-sm btn-outline-primary editBtn" 
                                data-bs-toggle="modal" data-bs-target="#editModal"
                                data-id="${res.id}"
                                data-full-name="${escapeAttr(res.full_name)}"
                                data-email="${escapeAttr(res.email)}"
                                data-phone="${escapeAttr(res.phone)}"
                                data-reserve-date-start="${escapeAttr(res.reserve_date_start || res.reserve_date || '')}"
                                data-reserve-date-end="${escapeAttr(res.reserve_date_end || res.reserve_date || '')}"
                                data-preferred-time-start="${escapeAttr(res.preferred_time_start || res.time_slot || '')}"
                                data-checkout-time="${escapeAttr(res.checkout_time || '')}"
                                data-guests="${escapeAttr(res.guests)}"
                            >
                                Edit
                            </button>
                            <button class="btn btn-sm btn-danger btn-delete" data-id="${res.id}">Delete</button>
                        </div>
                    </td>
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
    const delBtn = e.target.closest('.btn-delete');
    if (delBtn) {
        const id = delBtn.dataset.id;
        if (confirm('Are you sure you want to delete this reservation?')) {
            deleteReservation(id);
        }
    }
});

// Populate modal when Bootstrap opens it. Use show.bs.modal to get relatedTarget
const editModalEl = document.getElementById('editModal');
if (editModalEl) {
    editModalEl.addEventListener('show.bs.modal', function(event) {
        const trigger = event.relatedTarget; // the button that triggered the modal
        if (!trigger) return;
        const dataset = trigger.dataset;
        try {
            // reuse openEditModal logic but avoid creating modal again
            populateHourOptions();

            document.getElementById('editId').value = dataset.id || '';
            document.getElementById('editFullName').value = dataset.fullName || '';
            document.getElementById('editEmail').value = dataset.email || '';
            document.getElementById('editPhone').value = dataset.phone || '';

            // populate edit date hidden fields and display
            if (dataset.reserveDateStart) {
                document.getElementById('editReserveDateStart').value = dataset.reserveDateStart;
                document.getElementById('editReserveDate').value = dataset.reserveDateStart;
                dpStartEdit = new Date(dataset.reserveDateStart + 'T00:00:00');
            } else if (dataset.reserveDate) {
                document.getElementById('editReserveDate').value = dataset.reserveDate;
                document.getElementById('editReserveDateStart').value = dataset.reserveDate;
                dpStartEdit = new Date(dataset.reserveDate + 'T00:00:00');
            }
            if (dataset.reserveDateEnd) {
                document.getElementById('editReserveDateEnd').value = dataset.reserveDateEnd;
                dpEndEdit = new Date(dataset.reserveDateEnd + 'T00:00:00');
            } else {
                dpEndEdit = null;
            }

            // update edit display text
            const editDisplay = document.getElementById('editReserveDateDisplay');
            if (dpStartEdit && dpEndEdit) editDisplay.value = `${formatDisplay(dpStartEdit)} — ${formatDisplay(dpEndEdit)}`;
            else if (dpStartEdit) editDisplay.value = formatDisplay(dpStartEdit);
            else editDisplay.value = '';

            // times
            const preferredTimeStart = dataset.preferredTimeStart || dataset.timeSlot || '';
            if (preferredTimeStart) {
                const parts = preferredTimeStart.split(' ');
                const time = parts[0] || '';
                const ampm = parts[1] || '';
                const [hh, mm] = time.split(':');
                if (hh) document.getElementById('editHours').value = hh;
                if (mm) document.getElementById('editMinutes').value = mm;
                if (ampm) document.getElementById('editAmpm').value = ampm;
            }

            const checkoutTime = dataset.checkoutTime || '';
            if (checkoutTime) {
                const parts = checkoutTime.split(' ');
                const time = parts[0] || '';
                const ampm = parts[1] || '';
                const [hh, mm] = time.split(':');
                if (hh) document.getElementById('editCheckoutHours').value = hh;
                if (mm) document.getElementById('editCheckoutMinutes').value = mm;
                if (ampm) document.getElementById('editCheckoutAmpm').value = ampm;
            }

            if (dataset.guests) document.getElementById('editGuests').value = dataset.guests;

            // render edit calendar with pre-populated values
            renderCalendarEdit(dpCurrentEdit.getFullYear(), dpCurrentEdit.getMonth());
        } catch (err) {
            console.error('Error populating edit modal:', err);
        }
    });
}

function openEditModal(dataset) {
    populateHourOptions();

    // dataset uses camelCase for hyphenated data- attributes
    document.getElementById('editId').value = dataset.id || '';
    document.getElementById('editFullName').value = dataset.fullName || '';
    document.getElementById('editEmail').value = dataset.email || '';
    document.getElementById('editPhone').value = dataset.phone || '';

    // populate start/end hidden inputs (camelCase dataset from hyphenated data- attributes)
    if (dataset.reserveDateStart) {
        document.getElementById('editReserveDateStart').value = dataset.reserveDateStart;
        document.getElementById('editReserveDate').value = dataset.reserveDateStart;
    } else if (dataset.reserveDate) {
        document.getElementById('editReserveDate').value = dataset.reserveDate;
        document.getElementById('editReserveDateStart').value = dataset.reserveDate;
    }

    if (dataset.reserveDateEnd) {
        document.getElementById('editReserveDateEnd').value = dataset.reserveDateEnd;
    }
    
    if (dataset.guests) {
        document.getElementById('editGuests').value = dataset.guests;
    }

    // parse preferred_time_start which is expected like "hh:mm AM"
    const preferredTimeStart = dataset.preferredTimeStart || dataset.timeSlot || '';
    if (preferredTimeStart) {
        const parts = preferredTimeStart.split(' ');
        const time = parts[0] || '';
        const ampm = parts[1] || '';
        const [hh, mm] = time.split(':');
        if (hh) document.getElementById('editHours').value = hh;
        if (mm) document.getElementById('editMinutes').value = mm;
        if (ampm) document.getElementById('editAmpm').value = ampm;
    }
    
    // parse checkout_time which is expected like "hh:mm AM"
    const checkoutTime = dataset.checkoutTime || '';
    if (checkoutTime) {
        const parts = checkoutTime.split(' ');
        const time = parts[0] || '';
        const ampm = parts[1] || '';
        const [hh, mm] = time.split(':');
        if (hh) document.getElementById('editCheckoutHours').value = hh;
        if (mm) document.getElementById('editCheckoutMinutes').value = mm;
        if (ampm) document.getElementById('editCheckoutAmpm').value = ampm;
    }
        // attendance_type has been removed from DB; skip populating attendance radios
    
    // Initialize and show modal
    const modalEl = document.getElementById('editModal');
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
}

function populateHourOptions() {
    const sel = document.getElementById('editHours');
    const selCheckout = document.getElementById('editCheckoutHours');
    
    // Populate preferred time start hours if not already populated
    if (sel && sel.options.length === 0) {
        for (let i = 1; i <= 12; i++) {
            const val = String(i).padStart(2, '0');
            const opt = document.createElement('option');
            opt.value = val;
            opt.textContent = val;
            sel.appendChild(opt);
        }
    }
    
    // Populate checkout hours if not already populated
    if (selCheckout && selCheckout.options.length === 0) {
        for (let i = 1; i <= 12; i++) {
            const val = String(i).padStart(2, '0');
            const optCheckout = document.createElement('option');
            optCheckout.value = val;
            optCheckout.textContent = val;
            selCheckout.appendChild(optCheckout);
        }
    }
}

/* ------------------ Date Range Picker (Bootstrap-styled) ------------------ */
// state
let dpCurrent = new Date(); // month being shown
let dpStart = null; // Date object
let dpEnd = null;   // Date object

function formatISO(d) {
    if (!d) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function formatDisplay(d) {
    if (!d) return '';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function openDatePicker() {
    const popup = document.getElementById('datePickerPopup');
    popup.classList.remove('d-none');
    renderCalendar(dpCurrent.getFullYear(), dpCurrent.getMonth());
}

function closeDatePicker() {
    const popup = document.getElementById('datePickerPopup');
    popup.classList.add('d-none');
}

function clearRange() {
    dpStart = null; dpEnd = null;
    document.getElementById('reserveDateDisplay').value = '';
    document.getElementById('reserveDateStart').value = '';
    document.getElementById('reserveDateEnd').value = '';
    document.getElementById('reserveDate').value = '';
    renderCalendar(dpCurrent.getFullYear(), dpCurrent.getMonth());
}

function renderCalendar(year, month) {
    const grid = document.getElementById('calendarGrid');
    const monthLabel = document.getElementById('monthLabel');
    const firstDay = new Date(year, month, 1);
    const startWeekDay = firstDay.getDay(); // 0..6
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    monthLabel.textContent = firstDay.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

    let html = '<table class="table table-sm mb-0"><thead><tr class="text-center">';
    const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    weekdays.forEach(w => { html += `<th class="small">${w}</th>`; });
    html += '</tr></thead><tbody>';

    let day = 1;
    for (let week = 0; week < 6; week++) {
        html += '<tr class="text-center align-middle">';
        for (let wd = 0; wd < 7; wd++) {
            if (week === 0 && wd < startWeekDay) {
                html += '<td></td>';
            } else if (day > daysInMonth) {
                html += '<td></td>';
            } else {
                const curDate = new Date(year, month, day);
                const iso = formatISO(curDate);
                let classes = 'dp-day btn btn-sm ';

                // determine state
                let isStart = dpStart && (formatISO(dpStart) === iso);
                let isEnd = dpEnd && (formatISO(dpEnd) === iso);
                let inRange = false;
                if (dpStart && dpEnd) {
                    const t = curDate.getTime();
                    inRange = t > dpStart.getTime() && t < dpEnd.getTime();
                }

                if (isStart) classes += 'dp-start';
                else if (isEnd) classes += 'dp-end';
                else if (inRange) classes += 'dp-inrange';
                else classes += 'btn-outline-secondary';

                html += `<td><button type="button" class="${classes}" data-date="${iso}" aria-label="${iso}" tabindex="0">${day}</button></td>`;
                day++;
            }
        }
        html += '</tr>';
        if (day > daysInMonth) break;
    }

    html += '</tbody></table>';
    grid.innerHTML = html;

    // attach click handlers to day buttons
    grid.querySelectorAll('.dp-day').forEach(btn => {
        btn.addEventListener('click', function() {
            const iso = this.dataset.date;
            const clicked = new Date(iso + 'T00:00:00');

            if (dpStart && dpEnd) {
                // reset and start new range
                dpStart = clicked; dpEnd = null;
            } else if (!dpStart) {
                dpStart = clicked;
            } else if (dpStart && !dpEnd) {
                if (clicked.getTime() < dpStart.getTime()) {
                    // if second click is before start, swap
                    dpEnd = dpStart;
                    dpStart = clicked;
                } else {
                    dpEnd = clicked;
                }
            }

            // update display and hidden inputs
            const display = document.getElementById('reserveDateDisplay');
            if (dpStart && dpEnd) {
                display.value = `${formatDisplay(dpStart)} — ${formatDisplay(dpEnd)}`;
                document.getElementById('reserveDateStart').value = formatISO(dpStart);
                document.getElementById('reserveDateEnd').value = formatISO(dpEnd);
                document.getElementById('reserveDate').value = formatISO(dpStart); // legacy
            } else if (dpStart && !dpEnd) {
                display.value = `${formatDisplay(dpStart)}`;
                document.getElementById('reserveDateStart').value = formatISO(dpStart);
                document.getElementById('reserveDateEnd').value = '';
                document.getElementById('reserveDate').value = formatISO(dpStart);
            }

            renderCalendar(dpCurrent.getFullYear(), dpCurrent.getMonth());
        });

        btn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
}

// open popup when display is clicked
document.getElementById('reserveDateDisplay').addEventListener('click', function() {
    openDatePicker();
});

// clear button
document.getElementById('clearRangeBtn').addEventListener('click', function() {
    clearRange();
});

// prev/next month
document.getElementById('prevMonthBtn').addEventListener('click', function() {
    dpCurrent.setMonth(dpCurrent.getMonth() - 1);
    renderCalendar(dpCurrent.getFullYear(), dpCurrent.getMonth());
});
document.getElementById('nextMonthBtn').addEventListener('click', function() {
    dpCurrent.setMonth(dpCurrent.getMonth() + 1);
    renderCalendar(dpCurrent.getFullYear(), dpCurrent.getMonth());
});

// close on outside click
document.addEventListener('click', function(e) {
    const popup = document.getElementById('datePickerPopup');
    const display = document.getElementById('reserveDateDisplay');
    if (!popup.classList.contains('d-none')) {
        if (!popup.contains(e.target) && e.target !== display && e.target.id !== 'clearRangeBtn') {
            closeDatePicker();
        }
    }
});

// render initial calendar when the page loads
document.addEventListener('DOMContentLoaded', function() {
    renderCalendar(dpCurrent.getFullYear(), dpCurrent.getMonth());
});

/* ------------------ Edit modal date-range picker (separate state) ------------------ */
let dpCurrentEdit = new Date();
let dpStartEdit = null;
let dpEndEdit = null;

function openEditDatePicker() {
    const popup = document.getElementById('editDatePickerPopup');
    popup.classList.remove('d-none');
    renderCalendarEdit(dpCurrentEdit.getFullYear(), dpCurrentEdit.getMonth());
}

function closeEditDatePicker() {
    const popup = document.getElementById('editDatePickerPopup');
    popup.classList.add('d-none');
}

function clearEditRange() {
    dpStartEdit = null; dpEndEdit = null;
    document.getElementById('editReserveDateDisplay').value = '';
    document.getElementById('editReserveDateStart').value = '';
    document.getElementById('editReserveDateEnd').value = '';
    renderCalendarEdit(dpCurrentEdit.getFullYear(), dpCurrentEdit.getMonth());
}

function renderCalendarEdit(year, month) {
    const grid = document.getElementById('editCalendarGrid');
    const monthLabel = document.getElementById('editMonthLabel');
    const firstDay = new Date(year, month, 1);
    const startWeekDay = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    monthLabel.textContent = firstDay.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

    let html = '<table class="table table-sm mb-0"><thead><tr class="text-center">';
    const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    weekdays.forEach(w => { html += `<th class="small">${w}</th>`; });
    html += '</tr></thead><tbody>';

    let day = 1;
    for (let week = 0; week < 6; week++) {
        html += '<tr class="text-center align-middle">';
        for (let wd = 0; wd < 7; wd++) {
            if (week === 0 && wd < startWeekDay) {
                html += '<td></td>';
            } else if (day > daysInMonth) {
                html += '<td></td>';
            } else {
                const curDate = new Date(year, month, day);
                const iso = formatISO(curDate);
                let classes = 'dp-day btn btn-sm ';

                let isStart = dpStartEdit && (formatISO(dpStartEdit) === iso);
                let isEnd = dpEndEdit && (formatISO(dpEndEdit) === iso);
                let inRange = false;
                if (dpStartEdit && dpEndEdit) {
                    const t = curDate.getTime();
                    inRange = t > dpStartEdit.getTime() && t < dpEndEdit.getTime();
                }

                if (isStart) classes += 'dp-start';
                else if (isEnd) classes += 'dp-end';
                else if (inRange) classes += 'dp-inrange';
                else classes += 'btn-outline-secondary';

                html += `<td><button type="button" class="${classes}" data-date="${iso}" aria-label="${iso}" tabindex="0">${day}</button></td>`;
                day++;
            }
        }
        html += '</tr>';
        if (day > daysInMonth) break;
    }

    html += '</tbody></table>';
    grid.innerHTML = html;

    grid.querySelectorAll('.dp-day').forEach(btn => {
        btn.addEventListener('click', function() {
            const iso = this.dataset.date;
            const clicked = new Date(iso + 'T00:00:00');

            if (dpStartEdit && dpEndEdit) {
                dpStartEdit = clicked; dpEndEdit = null;
            } else if (!dpStartEdit) {
                dpStartEdit = clicked;
            } else if (dpStartEdit && !dpEndEdit) {
                if (clicked.getTime() < dpStartEdit.getTime()) {
                    dpEndEdit = dpStartEdit;
                    dpStartEdit = clicked;
                } else {
                    dpEndEdit = clicked;
                }
            }

            const display = document.getElementById('editReserveDateDisplay');
            if (dpStartEdit && dpEndEdit) {
                display.value = `${formatDisplay(dpStartEdit)} — ${formatDisplay(dpEndEdit)}`;
                document.getElementById('editReserveDateStart').value = formatISO(dpStartEdit);
                document.getElementById('editReserveDateEnd').value = formatISO(dpEndEdit);
            } else if (dpStartEdit && !dpEndEdit) {
                display.value = `${formatDisplay(dpStartEdit)}`;
                document.getElementById('editReserveDateStart').value = formatISO(dpStartEdit);
                document.getElementById('editReserveDateEnd').value = '';
            }

            renderCalendarEdit(dpCurrentEdit.getFullYear(), dpCurrentEdit.getMonth());
        });

        btn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
}

// open edit picker when display clicked
document.addEventListener('click', function(e) {
    if (e.target && e.target.id === 'editReserveDateDisplay') {
        openEditDatePicker();
    }
});

// edit clear button
document.getElementById('editClearRangeBtn').addEventListener('click', function() {
    clearEditRange();
});

// prev/next for edit
document.getElementById('editPrevMonthBtn').addEventListener('click', function() {
    dpCurrentEdit.setMonth(dpCurrentEdit.getMonth() - 1);
    renderCalendarEdit(dpCurrentEdit.getFullYear(), dpCurrentEdit.getMonth());
});
document.getElementById('editNextMonthBtn').addEventListener('click', function() {
    dpCurrentEdit.setMonth(dpCurrentEdit.getMonth() + 1);
    renderCalendarEdit(dpCurrentEdit.getFullYear(), dpCurrentEdit.getMonth());
});

// close edit popup when clicking outside
document.addEventListener('click', function(e) {
    const popup = document.getElementById('editDatePickerPopup');
    const display = document.getElementById('editReserveDateDisplay');
    if (!popup.classList.contains('d-none')) {
        if (!popup.contains(e.target) && e.target !== display && e.target.id !== 'editClearRangeBtn') {
            closeEditDatePicker();
        }
    }
});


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

    // Build preferred_time_start and checkout_time to match server expectations
    const hh = document.getElementById('editHours').value || '';
    const mm = document.getElementById('editMinutes').value || '';
    const ampm = document.getElementById('editAmpm').value || '';
    const preferredTimeStart = `${hh}:${mm} ${ampm}`.trim();
    fd.append('preferred_time_start', preferredTimeStart);
    
    const checkoutHh = document.getElementById('editCheckoutHours').value || '';
    const checkoutMm = document.getElementById('editCheckoutMinutes').value || '';
    const checkoutAmpm = document.getElementById('editCheckoutAmpm').value || '';
    const checkoutTime = `${checkoutHh}:${checkoutMm} ${checkoutAmpm}`.trim();
    fd.append('checkout_time', checkoutTime);

    // attendance_type column removed — no attendance value appended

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

function setTodayDate() {
    const dateField = document.getElementById('date');
    if (dateField) {
        const today = new Date();
        const formattedDate = today.toISOString().split('T')[0];
        dateField.value = formattedDate;
    }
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
    
    // Add checkout time data
    const checkoutHours = document.getElementById('checkoutHours').value;
    const checkoutMinutes = document.getElementById('checkoutMinutes').value;
    const checkoutAmpm = document.getElementById('checkoutAmpm').value;
    
    formData.append('checkoutHours', checkoutHours);
    formData.append('checkoutMinutes', checkoutMinutes);
    formData.append('checkoutAmpm', checkoutAmpm);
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

// Toggle between form view and table view
function showFormView() {
    console.log('Showing form view');
    document.getElementById('reservationFormContainer').style.display = 'block';
    document.getElementById('reservationTableContainer').style.display = 'none';
    
    // Update button states
    document.getElementById('showFormBtn').className = 'btn btn-primary d-flex align-items-center';
    document.getElementById('showTableBtn').className = 'btn btn-outline-secondary d-flex align-items-center';
}

function showTableView() {
    console.log('Showing table view');
    document.getElementById('reservationFormContainer').style.display = 'none';
    document.getElementById('reservationTableContainer').style.display = 'block';
    
    // Update button states
    document.getElementById('showFormBtn').className = 'btn btn-outline-secondary d-flex align-items-center';
    document.getElementById('showTableBtn').className = 'btn btn-primary d-flex align-items-center';
}

// Make sure to set up event handlers after DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded');
    
    // Initial setup
    setTodayDate();
    fetchReservations();

    // Wire up view toggle buttons with direct click handlers
    document.querySelector('#showFormBtn').onclick = function(e) {
        e.preventDefault();
        console.log('Show Form clicked');
        showFormView();
        const f = document.querySelector('#reservationFormContainer input, #reservationFormContainer select');
        if (f) f.focus();
    };
    
    document.querySelector('#showTableBtn').onclick = function(e) {
        e.preventDefault();
        console.log('Show Table clicked');
        showTableView();
        fetchReservations();
    };

    // Show form view by default (after a small delay to ensure DOM is ready)
    setTimeout(() => {
        console.log('Setting initial view');
        showFormView();
    }, 0);
});
