document.addEventListener('DOMContentLoaded', function() {
    fetchReservations();
    setupModalHandlers();
});

function fetchReservations() {
    fetch('../controls/fetch.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Update total reservations count
                const total = data.data ? data.data.length : 0;
                document.getElementById('totalReservations').textContent = `Total Reservation/s: ${total}`;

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
                                data-full-name="${res.full_name}"
                                data-email="${res.email}"
                                data-phone="${res.phone}"
                                data-reserve-date-start="${res.reserve_date_start}"
                                data-reserve-date-end="${res.reserve_date_end}"
                                data-preferred-time-start="${res.preferred_time_start}"
                                data-checkout-time="${res.checkout_time}"
                                data-guests="${res.guests}"
                                onclick="openEditModal(this.dataset)"
                            >
                               <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-danger btn-delete" data-id="${res.id}"><i class="bi bi-trash3"></i></button>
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

function setupModalHandlers() {
    const editModalEl = document.getElementById('editModal');
    if (!editModalEl) return;

    editModalEl.addEventListener('show.bs.modal', function(event) {
        const trigger = event.relatedTarget;
        if (!trigger) return;
        
        try {
            console.log('Edit button clicked, populating modal...');
            const dataset = {
                id: trigger.getAttribute('data-id'),
                fullName: trigger.getAttribute('data-full-name'),
                email: trigger.getAttribute('data-email'),
                phone: trigger.getAttribute('data-phone'),
                reserveDateStart: trigger.getAttribute('data-reserve-date-start'),
                reserveDateEnd: trigger.getAttribute('data-reserve-date-end'),
                preferredTimeStart: trigger.getAttribute('data-preferred-time-start'),
                checkoutTime: trigger.getAttribute('data-checkout-time'),
                guests: trigger.getAttribute('data-guests')
            };
            console.log('Modal data:', dataset);

            // Initialize select options first
            populateHourOptions();

            // Basic fields
            const fields = {
                'editId': 'id',
                'editFullName': 'fullName',
                'editEmail': 'email',
                'editPhone': 'phone',
                'editGuests': 'guests'
            };
            
            Object.entries(fields).forEach(([elementId, dataKey]) => {
                const element = document.getElementById(elementId);
                if (element) element.value = dataset[dataKey] || '';
            });

            // Handle reservation dates
            const dateStart = dataset.reserveDateStart || dataset.reserveDate || '';
            const dateEnd = dataset.reserveDateEnd || dataset.reserveDate || '';

            // Set hidden date inputs
            document.getElementById('editReserveDateStart').value = dateStart;
            document.getElementById('editReserveDateEnd').value = dateEnd;

            // Update date picker state
            if (dateStart) {
                dpStartEdit = new Date(dateStart + 'T00:00:00');
                dpEndEdit = dateEnd ? new Date(dateEnd + 'T00:00:00') : null;
            } else {
                dpStartEdit = null;
                dpEndEdit = null;
            }
            console.log('Setting up time fields...');
            
            // Parse and set preferred time start
            const preferredTime = dataset.preferredTimeStart || '';
            console.log('Preferred time:', preferredTime);
            if (preferredTime) {
                const [time = '', ampm = ''] = preferredTime.split(' ');
                const [hours = '', minutes = ''] = time.split(':');
                
                document.getElementById('editHours').value = hours;
                document.getElementById('editMinutes').value = minutes || '00';
                document.getElementById('editAmpm').value = ampm || 'AM';
                
                console.log('Set preferred time:', { hours, minutes, ampm });
            }

            // Parse and set checkout time
            const checkoutTime = dataset.checkoutTime || '';
            console.log('Checkout time:', checkoutTime);
            if (checkoutTime) {
                const [time = '', ampm = ''] = checkoutTime.split(' ');
                const [hours = '', minutes = ''] = time.split(':');
                
                document.getElementById('editCheckoutHours').value = hours;
                document.getElementById('editCheckoutMinutes').value = minutes || '00';
                document.getElementById('editCheckoutAmpm').value = ampm || 'AM';
                
                console.log('Set checkout time:', { hours, minutes, ampm });
            }
            
            // Force calendar render
            renderCalendarEdit(dpCurrentEdit.getFullYear(), dpCurrentEdit.getMonth());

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

    const modalElement = document.getElementById('editModal');

    // make sure the hidden id is present immediately
    const idEl = document.getElementById('editId');
    if (idEl) idEl.value = dataset.id || '';

    modalElement.addEventListener('shown.bs.modal', () => {
        // Date range display
        const dateInput = document.getElementById('editReserveDateDisplay');

        dateInput.value = `${dataset.reserveDateStart} — ${dataset.reserveDateEnd}`

        // if (dateInput && dataset.reserveDateStart) {
        //     dateInput.value = formatDisplay(new Date(dataset.reserveDateStart));
        // }
        // if (dateInput && dataset.reserveDateEnd) {
        //     dateInput.value += ' — ' + formatDisplay(new Date(dataset.reserveDateEnd));
        // }

        // Basic info
        const fullNameInput = document.getElementById('editFullName');
        const emailInput = document.getElementById('editEmail');
        const phoneInput = document.getElementById('editPhone');
        const guestsInput = document.getElementById('editGuests');

        if (fullNameInput) fullNameInput.value = dataset.fullName || '';
        if (emailInput) emailInput.value = dataset.email || '';
        if (phoneInput) phoneInput.value = dataset.phone || '';
        if (guestsInput) guestsInput.value = dataset.guests || '';

        // Preferred time start
        if (dataset.preferredTimeStart) {
            const [time, ampm] = dataset.preferredTimeStart.split(' ');
            const [hh, mm] = time.split(':');
            document.getElementById('editHours').value = hh || '';
            document.getElementById('editMinutes').value = mm || '';
            document.getElementById('editAmpm').value = ampm || '';
        }

        // Checkout time
        if (dataset.checkoutTime) {
            const [time, ampm] = dataset.checkoutTime.split(' ');
            const [hh, mm] = time.split(':');
            document.getElementById('editCheckoutHours').value = hh || '';
            document.getElementById('editCheckoutMinutes').value = mm || '';
            document.getElementById('editCheckoutAmpm').value = ampm || '';
        }
    }, { once: true });

    modal.show();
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
    if (dataset.reserveDateStart) {
    dpStartEdit = new Date(dataset.reserveDateStart);
    dpCurrentEdit = new Date(dataset.reserveDateStart);
    }
    if (dataset.reserveDateEnd) {
        dpEndEdit = new Date(dataset.reserveDateEnd);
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
}
/* Date Range Picker */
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

/* ------------------ modal date-range picker ------------------ */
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

window.onload = function() {
    setTodayDate();
    fetchReservations(); 
};


// Toggle between form view and table view
function showFormView() {
    const formContainer = document.getElementById('reservationFormContainer');
    const tableContainer = document.getElementById('reservationTableContainer');
    const showFormBtn = document.getElementById('showFormBtn');
    const showTableBtn = document.getElementById('showTableBtn');
    if (formContainer) formContainer.classList.remove('d-none');
    if (tableContainer) tableContainer.classList.add('d-none');
    if (showFormBtn) {
        showFormBtn.classList.remove('btn-outline-secondary');
        showFormBtn.classList.add('btn-primary');
    }
    if (showTableBtn) {
        showTableBtn.classList.remove('btn-primary');
        showTableBtn.classList.add('btn-outline-secondary');
    }
}

function showTableView() {
    const formContainer = document.getElementById('reservationFormContainer');
    const tableContainer = document.getElementById('reservationTableContainer');
    const showFormBtn = document.getElementById('showFormBtn');
    const showTableBtn = document.getElementById('showTableBtn');
    if (formContainer) formContainer.classList.add('d-none');
    if (tableContainer) tableContainer.classList.remove('d-none');
    if (showFormBtn) {
        showFormBtn.classList.remove('btn-primary');
        showFormBtn.classList.add('btn-outline-secondary');
    }
    if (showTableBtn) {
        showTableBtn.classList.remove('btn-outline-secondary');
        showTableBtn.classList.add('btn-primary');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const showFormBtn = document.getElementById('showFormBtn');
    const showTableBtn = document.getElementById('showTableBtn');
    if (showFormBtn) showFormBtn.addEventListener('click', function() {
        showFormView();
        // move focus to first form input
        const f = document.querySelector('#reservationFormContainer input, #reservationFormContainer select');
        if (f) f.focus();
    });
    if (showTableBtn) showTableBtn.addEventListener('click', function() {
        showTableView();
        // refresh table data when viewing
        fetchReservations();
    });
});
