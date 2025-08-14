 // Global variables
        let destinations = [];
        let hotels = [];
        let events = [];
        const API_BASE = 'http://localhost:2007';

        // Page navigation
        function showPage(pageId) {
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
            document.getElementById(pageId).classList.add('active');

            // Load data when pages are accessed
            if (pageId === 'destinations' && destinations.length === 0) {
                loadDestinations();
            } else if (pageId === 'hotels' && hotels.length === 0) {
                loadHotels();
            } else if (pageId === 'events' && events.length === 0) {
                loadEvents();
            } else if (pageId === 'booking') {
                populateBookingSelects();
            }
        }

        // API calls
        async function apiCall(endpoint, options = {}) {
            try {
                const response = await fetch(`${API_BASE}${endpoint}`, options);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.error('API call failed:', error);
                showError(`Failed to ${options.method || 'fetch'} data. Please try again.`);
                return null;
            }
        }

        // Load destinations
        async function loadDestinations() {
            const data = await apiCall('/destinations');
            if (data) {
                destinations = data;
                displayDestinations(destinations);
                displayHomeAttractions(destinations.slice(0, 6));
            }
        }

        // Load hotels
        async function loadHotels() {
            const data = await apiCall('/hotels');
            if (data) {
                hotels = data;
                displayHotels(hotels);
            }
        }

        // Load events
        async function loadEvents() {
            const data = await apiCall('/events');
            if (data) {
                events = data;
                displayEvents(events);
            }
        }

        // Display functions
        function displayDestinations(destinationsList) {
            const container = document.getElementById('destinationsList');
            container.innerHTML = destinationsList.map(dest => `
                <div class="attraction-card" data-category="${dest.category}">
                    <img src="${dest.image_url}" alt="${dest.name}" loading="lazy">
                    <div class="attraction-card-content">
                        <h3>${dest.name}</h3>
                        <p><strong>Category:</strong> ${dest.category}</p>
                        <p>${dest.description}</p>
                    </div>
                </div>
            `).join('');
        }

        function displayHomeAttractions(attractionsList) {
            const container = document.getElementById('homeAttractions');
            container.innerHTML = attractionsList.map(dest => `
                <div class="attraction-card">
                    <img src="${dest.image_url}" alt="${dest.name}" loading="lazy">
                    <div class="attraction-card-content">
                        <h3>${dest.name}</h3>
                        <p>${dest.description}</p>
                        <a href="#" class="btn" onclick="showPage('destinations')">Learn More</a>
                    </div>
                </div>
            `).join('');
        }

        function displayHotels(hotelsList) {
            const container = document.getElementById('hotelsList');
            container.innerHTML = hotelsList.map(hotel => `
                <div class="hotel-card">
                    <img src="${hotel.image_url}" alt="${hotel.name}" loading="lazy">
                    <div class="hotel-card-content">
                        <h3>${hotel.name}</h3>
                        <p><strong>Location:</strong> ${hotel.location}</p>
                        <div class="hotel-rating">${'★'.repeat(Math.floor(hotel.rating))}${'☆'.repeat(5-Math.floor(hotel.rating))} ${hotel.rating}/5</div>
                        <div class="hotel-price">₹${hotel.price_per_night}/night</div>
                        <button class="btn" onclick="bookHotel(${hotel.id})">Book Now</button>
                    </div>
                </div>
            `).join('');
        }

        function displayEvents(eventsList) {
            const container = document.getElementById('eventsList');
            container.innerHTML = eventsList.map(event => `
                <div class="event-card">
                    <div class="event-date">${formatDate(event.date)}</div>
                    <h3>${event.name}</h3>
                    <p><strong>Location:</strong> ${event.location}</p>
                    <p>${event.description}</p>
                    <button class="btn" onclick="registerEvent(${event.id})">Register</button>
                </div>
            `).join('');
        }

        // Filter destinations
        function filterDestinations(category) {
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            event.target.classList.add('active');

            const filteredDestinations = category === 'all' ? destinations : destinations.filter(dest => dest.category === category);
            displayDestinations(filteredDestinations);
        }

        // Booking functions
        function bookHotel(hotelId) {
            showPage('booking');
            document.getElementById('bookingType').value = 'hotel';
            toggleBookingForm();
            document.getElementById('hotelSelect').value = hotelId;
        }

        function registerEvent(eventId) {
            showPage('booking');
            document.getElementById('bookingType').value = 'event';
            toggleBookingForm();
            document.getElementById('eventSelect').value = eventId;
        }

        function toggleBookingForm() {
            const bookingType = document.getElementById('bookingType').value;
            const hotelForm = document.getElementById('hotelBookingForm');
            const eventForm = document.getElementById('eventRegistrationForm');

            if (bookingType === 'hotel') {
                hotelForm.style.display = 'block';
                eventForm.style.display = 'none';
            } else if (bookingType === 'event') {
                hotelForm.style.display = 'none';
                eventForm.style.display = 'block';
            } else {
                hotelForm.style.display = 'none';
                eventForm.style.display = 'none';
            }
        }

        function populateBookingSelects() {
            const hotelSelect = document.getElementById('hotelSelect');
            const eventSelect = document.getElementById('eventSelect');

            hotelSelect.innerHTML = '<option value="">Choose a hotel</option>' + 
                hotels.map(hotel => `<option value="${hotel.id}">${hotel.name} - ${hotel.location}</option>`).join('');

            eventSelect.innerHTML = '<option value="">Choose an event</option>' + 
                events.map(event => `<option value="${event.id}">${event.name} - ${formatDate(event.date)}</option>`).join('');
        }

        // Form submissions
        async function submitHotelBooking(event) {
            event.preventDefault();
            const formData = {
                customer_name: document.getElementById('customerName').value,
                customer_email: document.getElementById('customerEmail').value,
                customer_phone: document.getElementById('customerPhone').value,
                booking_type: 'Hotel',
                reference_id: parseInt(document.getElementById('hotelSelect').value),
                booking_date: document.getElementById('bookingDate').value
            };

            const result = await apiCall('/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
             if (result) {
        localStorage.setItem("lastBooking", JSON.stringify(formData));
        window.location.href = "confirm.html";
    }

            
        }

        async function submitEventRegistration(event) {
            event.preventDefault();
            const formData = {
                customer_name: document.getElementById('eventCustomerName').value,
                customer_email: document.getElementById('eventCustomerEmail').value,
                customer_phone: document.getElementById('eventCustomerPhone').value,
                event_id: parseInt(document.getElementById('eventSelect').value)
            };

            const result = await apiCall('/event-registrations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (result) {
        localStorage.setItem("lastBooking", JSON.stringify(formData));
        window.location.href = "confirm.html";
    }
}

        // Utility functions
        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        function showError(message) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error';
            errorDiv.textContent = message;
            document.body.prepend(errorDiv);
            setTimeout(() => errorDiv.remove(), 5000);
        }

        function showSuccess(message) {
            const successDiv = document.createElement('div');
            successDiv.className = 'success';
            successDiv.textContent = message;
            document.body.prepend(successDiv);
            setTimeout(() => successDiv.remove(), 5000);
        }
        

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            loadDestinations();
        });