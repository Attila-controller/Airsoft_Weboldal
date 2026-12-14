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
            // Szóközök tiltása e-mail címnél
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

        // IDE jön a múltbeli dátum tiltása:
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