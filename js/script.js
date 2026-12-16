// 1. TERMÉKEK KERESÉSE | WEBÁRUHÁZHOZ

document.addEventListener('DOMContentLoaded', function () {


    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            const searchText = this.value.toLowerCase().trim();
            const productColumns = document.querySelectorAll('.container .col-md-4');

            productColumns.forEach(col => {
                const card = col.querySelector('.hover-card');
                if (card) {
                    const title = card.querySelector('.fw-semibold')?.textContent.toLowerCase() || '';
                    col.style.display = title.includes(searchText) ? '' : 'none';
                }
            });
        });
    }


    let cart = [];

    document.querySelectorAll('.hover-card').forEach(card => {
        card.style.cursor = 'pointer';
        card.title = 'Kattints a kosárba helyezéshez!';

        card.addEventListener('click', function () {
            const name = this.querySelector('.fw-semibold')?.textContent.trim();
            const priceText = this.querySelector('h4')?.textContent.trim();
            const price = parseInt(priceText.replace(/\D/g, ''), 10);

            if (name && !isNaN(price)) {
                cart.push({ name, price });
                updateCartUI();
            }
        });
    });

    function updateCartUI() {
        const cartCount = document.getElementById('cartCount');
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');

        if (!cartCount || !cartItems || !cartTotal) return;

        cartCount.textContent = cart.length;
        cartItems.innerHTML = '';

        let total = 0;

        if (cart.length === 0) {
            cartItems.innerHTML = '<li class="list-group-item text-muted">A kosár jelenleg üres.</li>';
        } else {
            cart.forEach((item, index) => {
                total += item.price;
                const li = document.createElement('li');
                li.className = 'list-group-item d-flex justify-content-between align-items-center';
                li.innerHTML = `
                    <span>${item.name}</span>
                    <div>
                        <span class="fw-bold me-3">${item.price.toLocaleString('hu-HU')} HUF</span>
                        <button class="btn btn-sm btn-outline-danger rounded-0" onclick="removeFromCart(${index})">X</button>
                    </div>
                `;
                cartItems.appendChild(li);
            });
        }

        cartTotal.textContent = total.toLocaleString('hu-HU') + ' HUF';
    }


    window.removeFromCart = function (index) {
        cart.splice(index, 1);
        updateCartUI();
    };

    window.checkout = function () {
        if (cart.length === 0) {
            alert('A kosarad üres!');
            return;
        }
        alert('Köszönjük a megrendelést! Összesen: ' + document.getElementById('cartTotal').textContent);
        cart = [];
        updateCartUI();
    };

});




// |Időpontfoglalás JS|    




function includeHtml(name) {
    fetch(`./${name}.html`)
        .then(response => response.text())
        .then(html => document.querySelector(name).innerHTML = html);
}

document.addEventListener("DOMContentLoaded", () => {
    const dateInput = document.querySelector('input[placeholder="yyyy/mm/dd"]');
    const emailInput = document.querySelector('input[placeholder="example@gmail.com"]');
    const phoneInput = document.querySelector('input[placeholder="+36 30 303 3030"]');

    const slotButtons = Array.from(document.querySelectorAll("button.zod-button2"));
    const actionButtons = Array.from(document.querySelectorAll("button.zod-button"));

    const bookButton = actionButtons.find((btn) => btn.textContent.trim().toLowerCase() === "foglalás");
    const clearButton = actionButtons.find((btn) => btn.textContent.trim().toLowerCase() === "törlés");

    let selectedTime = null;

    const closedMonthDays = new Set([
        "01-01",
        "03-15",
        "03-26",
        "03-29",
        "05-01",
        "05-17",
        "08-20",
        "10-23",
        "11-01",
        "12-24",
        "12-25",
        "12-26",
    ]);

    if (dateInput) {
        dateInput.addEventListener("input", () => {
            let cleaned = dateInput.value.replace(/[^0-9/]/g, "");
            if (cleaned.length > 10) {
                cleaned = cleaned.slice(0, 10);
            }
            dateInput.value = cleaned;
        });
    }

    if (phoneInput) {
        phoneInput.addEventListener("input", () => {
            let cleaned = phoneInput.value.replace(/[^0-9+\s-]/g, "");
            if (cleaned.length > 18) {
                cleaned = cleaned.slice(0, 18);
            }
            phoneInput.value = cleaned;
        });
    }

    if (emailInput) {
        emailInput.addEventListener("input", () => {

            emailInput.value = emailInput.value.replace(/\s+/g, "");
        });
    }

    slotButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const wasActive = btn.classList.contains("active");

            slotButtons.forEach((otherBtn) => {
                otherBtn.classList.remove("active");
                otherBtn.setAttribute("aria-pressed", "false");
            });

            if (!wasActive) {
                btn.classList.add("active");
                btn.setAttribute("aria-pressed", "true");
                selectedTime = btn.textContent.trim();
            } else {
                selectedTime = null;
            }
        });
    });

    function validateDate(value) {
        const match = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(value.trim());
        if (!match) {
            return "A dátumnak yyyy/mm/dd formátumúnak kell lennie (pl. 2026/12/15).";
        }

        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);

        if (month < 1 || month > 12 || day < 1 || day > 31) {
            return "Érvénytelen hónap vagy nap szerepel a dátumban.";
        }

        const dateObj = new Date(year, month - 1, day);
        if (
            dateObj.getFullYear() !== year ||
            dateObj.getMonth() !== month - 1 ||
            dateObj.getDate() !== day
        ) {
            return "Ez a naptári dátum nem létezik.";
        }


        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (dateObj < today) {
            return "Múltbeli dátumra nem tudsz időpontot foglalni!";
        }

        if (dateObj.getDay() === 0) {
            return "Vasárnap zárva tartunk, válassz másik napot!";
        }

        const mmdd = `${match[2]}-${match[3]}`;
        if (closedMonthDays.has(mmdd)) {
            return "Ezen az ünnepnapon zárva tartunk!";
        }

        return null;
    }

    function validateEmail(value) {
        const trimmed = value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(trimmed)) {
            return "Kérlek, érvényes e-mail címet adj meg (pl. example@gmail.com).";
        }
        return null;
    }

    function validatePhone(value) {
        const trimmed = value.trim();
        const digitsOnly = trimmed.replace(/\D/g, "");
        if (digitsOnly.length < 7 || digitsOnly.length > 15 || !/^[+]?[0-9\s-]+$/.test(trimmed)) {
            return "Kérlek, érvényes telefonszámot adj meg (pl. +36 30 303 3030).";
        }
        return null;
    }

    if (bookButton) {
        bookButton.addEventListener("click", () => {
            const dateVal = dateInput ? dateInput.value : "";
            const emailVal = emailInput ? emailInput.value : "";
            const phoneVal = phoneInput ? phoneInput.value : "";

            const errors = [];

            const dateErr = validateDate(dateVal);
            if (dateErr) errors.push(dateErr);

            const emailErr = validateEmail(emailVal);
            if (emailErr) errors.push(emailErr);

            const phoneErr = validatePhone(phoneVal);
            if (phoneErr) errors.push(phoneErr);

            if (!selectedTime) {
                errors.push("Válassz ki egy időpontot a gombok közül!");
            }

            if (errors.length > 0) {
                alert("Hiba a foglalásban:\n- " + errors.join("\n- "));
                return;
            }

            alert(
                `Sikeres foglalás!\n\n` +
                `Dátum: ${dateVal.trim()}\n` +
                `Időpont: ${selectedTime}\n` +
                `E-mail: ${emailVal.trim()}\n` +
                `Telefon: ${phoneVal.trim()}`
            );
        });
    }

    function resetForm() {
        if (dateInput) dateInput.value = "";
        if (emailInput) emailInput.value = "";
        if (phoneInput) phoneInput.value = "";

        slotButtons.forEach((btn) => {
            btn.classList.remove("active");
            btn.removeAttribute("aria-pressed");
        });
        selectedTime = null;
    }

    if (clearButton) {
        clearButton.addEventListener("click", resetForm);
    }
});




// |Webáruház Kosár|




document.addEventListener('DOMContentLoaded', function () {
    let cart = [];
    let popupTimer;


    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            const searchText = this.value.toLowerCase().trim();
            const productColumns = document.querySelectorAll('.container .col-md-4, .container .col-lg-4 .hover-card');

            document.querySelectorAll('.container .col-md-4').forEach(col => {
                const card = col.querySelector('.hover-card');
                if (card) {
                    const title = card.querySelector('.fw-semibold')?.textContent.toLowerCase() || '';
                    col.style.display = title.includes(searchText) ? '' : 'none';
                }
            });
        });
    }


    document.addEventListener('click', function (e) {

        if (e.target.closest('#cartModal')) return;

        const card = e.target.closest('.hover-card');
        if (!card) return;

        const name = card.querySelector('.fw-semibold')?.textContent.trim();
        const priceText = card.querySelector('h4')?.textContent.trim();
        const price = priceText ? parseInt(priceText.replace(/\D/g, ''), 10) : NaN;

        if (name && !isNaN(price)) {
            cart.push({ id: Date.now() + Math.random(), name: name, price: price });
            updateCartUI();
            showPopup(name);
        }
    });


    function showPopup(productName) {
        const popup = document.getElementById('customCartPopup');
        const popupText = document.getElementById('customPopupText');

        if (popup && popupText) {
            popupText.innerHTML = '<strong>' + productName + '</strong> bekerült a kosárba!';
            popup.style.display = 'flex';

            clearTimeout(popupTimer);
            popupTimer = setTimeout(function () {
                popup.style.display = 'none';
            }, 2500);
        }
    }


    function updateCartUI() {
        const cartCount = document.getElementById('cartCount');
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');

        if (!cartCount || !cartItems || !cartTotal) return;

        cartCount.textContent = cart.length;
        cartItems.innerHTML = '';

        let total = 0;

        if (cart.length === 0) {
            cartItems.innerHTML = '<li class="list-group-item text-muted">A kosár jelenleg üres.</li>';
        } else {
            cart.forEach(function (item) {
                total += item.price;

                const li = document.createElement('li');
                li.className = 'list-group-item d-flex justify-content-between align-items-center';

                const nameSpan = document.createElement('span');
                nameSpan.textContent = item.name;

                const rightDiv = document.createElement('div');

                const priceSpan = document.createElement('span');
                priceSpan.className = 'fw-bold me-3';
                priceSpan.textContent = item.price.toLocaleString('hu-HU') + ' HUF';

                const removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.className = 'btn btn-sm btn-outline-danger rounded-0';
                removeBtn.textContent = 'X';


                removeBtn.addEventListener('click', function (e) {
                    e.stopPropagation();
                    cart = cart.filter(cartItem => cartItem.id !== item.id);
                    updateCartUI();
                });

                rightDiv.appendChild(priceSpan);
                rightDiv.appendChild(removeBtn);
                li.appendChild(nameSpan);
                li.appendChild(rightDiv);
                cartItems.appendChild(li);
            });
        }

        cartTotal.textContent = total.toLocaleString('hu-HU') + ' HUF';
    }


    window.checkout = function () {
        if (cart.length === 0) {
            alert('A kosarad üres!');
            return;
        }
        alert('Köszönjük a megrendelést! Összesen: ' + document.getElementById('cartTotal').textContent);
        cart = [];
        updateCartUI();
    };
});

// |Időpontfoglalás gombok|

    
    document.addEventListener('click', function (e) {
        const colorBtn = e.target.closest('.color-btn');
        if (!colorBtn) return;

        
        e.stopPropagation();

        const card = colorBtn.closest('.hover-card');
        if (!card) return;

        
        const img = card.querySelector('.product-img');
        const title = card.querySelector('.fw-semibold');

        if (img && colorBtn.dataset.img) {
            img.src = colorBtn.dataset.img;
        }
        if (title && colorBtn.dataset.name) {
            title.textContent = colorBtn.dataset.name;
        }

        
        card.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.remove('border-2', 'border-dark');
            btn.classList.add('border-1', 'border-secondary');
        });
        colorBtn.classList.remove('border-1', 'border-secondary');
        colorBtn.classList.add('border-2', 'border-dark');
    });



    // |Webshop Countdown|
    document.addEventListener("DOMContentLoaded", () => {
    const clockElement = document.getElementById("clock");
    if (!clockElement) return;

    function updateClock() {
        const now = new Date();
        const targetDate = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
        const diff = Math.max(0, targetDate - now);

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        const format = (num) => String(num).padStart(2, "0");

        clockElement.textContent = `${days} nap, ${format(hours)}:${format(minutes)}:${format(seconds)}`;
    }

    updateClock();
    setInterval(updateClock, 1000);
});

