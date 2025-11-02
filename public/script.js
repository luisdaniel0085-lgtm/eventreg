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
    fetchReservations(); // ✅ Correct function name
};
