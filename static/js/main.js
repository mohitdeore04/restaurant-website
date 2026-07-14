document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.padding = '10px 0';
            navbar.style.background = 'rgba(18, 18, 18, 0.98)';
        } else {
            navbar.style.padding = '20px 0';
            navbar.style.background = 'rgba(18, 18, 18, 0.95)';
        }
    });

    // Smooth Scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Reservation Form Submission
    const reservationForm = document.getElementById('reservation-form');
    const alertBox = document.getElementById('reservation-alert');

    if (reservationForm) {
        reservationForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submit-btn');
            submitBtn.textContent = 'BOOKING...';
            submitBtn.disabled = true;

            const formData = {
                name: document.getElementById('res-name').value,
                phone: document.getElementById('res-phone').value,
                email: document.getElementById('res-email').value,
                guests: document.getElementById('res-guests').value,
                date: document.getElementById('res-date').value,
                time: document.getElementById('res-time').value,
                requests: document.getElementById('res-requests').value
            };

            try {
                const response = await fetch('/api/reservations', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (result.success) {
                    alertBox.textContent = 'Thank you! Your reservation is confirmed.';
                    alertBox.className = 'alert success';
                    reservationForm.reset();
                } else {
                    alertBox.textContent = 'Error: ' + result.message;
                    alertBox.className = 'alert error';
                }
            } catch (error) {
                alertBox.textContent = 'An unexpected error occurred. Please try again.';
                alertBox.className = 'alert error';
            } finally {
                alertBox.classList.remove('hidden');
                submitBtn.textContent = 'BOOK TABLE';
                submitBtn.disabled = false;
                
                // Hide alert after 5 seconds
                setTimeout(() => {
                    alertBox.classList.add('hidden');
                }, 5000);
            }
        });
    }
});
