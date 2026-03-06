// ============================
// SAKIA AL AMAL WEBSITE SCRIPT
// ============================

const donationForm = {
    name: document.getElementById("donorName"),
    email: document.getElementById("donorEmail"),
    category: document.getElementById("category"),
    quantity: document.getElementById("quantity"),
    recipient: document.getElementById("recipientName"),
    message: document.getElementById("message"),
    total: document.getElementById("totalAmount")
};

// ============================
// UPDATE PRICE
// ============================

function updatePrice() {
    donationForm.quantity.value = 1;
    calculateTotal();
}

// ============================
// CALCULATE TOTAL
// ============================

function calculateTotal() {

    const selectedOption =
        donationForm.category.options[donationForm.category.selectedIndex];

    const price = parseFloat(selectedOption.dataset.price);

    const quantity = parseInt(donationForm.quantity.value) || 1;

    const total = price * quantity;

    donationForm.total.innerText = "$" + total.toLocaleString();
}

// ============================
// SUBMIT DONATION
// ============================

async function submitDonation() {

    const data = {
        donorName: donationForm.name.value,
        donorEmail: donationForm.email.value,
        category: donationForm.category.value,
        quantity: parseInt(donationForm.quantity.value),
        unitPrice: parseFloat(
            donationForm.category.options[
                donationForm.category.selectedIndex
            ].dataset.price
        ),
        recipientName: donationForm.recipient.value,
        message: donationForm.message.value
    };

    if (!data.donorName) {
        showAlert("⚠️ الرجاء إدخال اسمك");
        return;
    }

    try {

        const btn = document.querySelector(".btn-donate");
        btn.innerText = "جارٍ المعالجة...";
        btn.disabled = true;

        const response = await fetch("/api/donate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {

            showSuccess(data.donorName, result.amount);

            clearForm();
            loadStats();
            loadRecentDonations();

        } else {

            showAlert("❌ حدث خطأ");

        }

        btn.innerText = "تبرع الآن";
        btn.disabled = false;

    } catch (error) {

        showAlert("❌ تعذر الاتصال بالخادم");

    }

}

// ============================
// SUCCESS MESSAGE
// ============================

function showSuccess(name, amount) {

    const success = document.createElement("div");

    success.className = "success-popup";

    success.innerHTML = `
        <div class="success-card">
            <h2>💚 شكراً ${name}</h2>
            <p>تم تسجيل تبرعك</p>
            <h3>$${amount.toLocaleString()}</h3>
            <button onclick="this.parentElement.parentElement.remove()">
            حسناً
            </button>
        </div>
    `;

    document.body.appendChild(success);

}

// ============================
// ALERT MESSAGE
// ============================

function showAlert(msg) {

    const alert = document.createElement("div");

    alert.className = "alert-box";

    alert.innerText = msg;

    document.body.appendChild(alert);

    setTimeout(() => alert.remove(), 3000);

}

// ============================
// ANIMATION ON SCROLL
// ============================

const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("show");

        }

    });

});

document.querySelectorAll(".animate").forEach(el => {

    observer.observe(el);

});

// ============================
// QR CODE GENERATOR
// ============================

function generateQR() {

    const qrContainer = document.getElementById("qrcode");

    new QRCode(qrContainer, {
        text: window.location.href,
        width: 180,
        height: 180
    });

}

// ============================
// LOAD STATS
// ============================

async function loadStats() {

    try {

        const res = await fetch("/api/stats");

        const data = await res.json();

        if (data.success) {

            animateCount("houses-count", data.data.houses_built);
            animateCount("schools-count", data.data.schools_built);
            animateCount("mosques-count", data.data.mosques_built);
            animateCount("wells-count", data.data.wells_drilled);

        }

    } catch (e) {

        console.log("Stats error");

    }

}

// ============================
// COUNT ANIMATION
// ============================

function animateCount(id, target) {

    const el = document.getElementById(id);

    let count = 0;

    const step = target / 50;

    const interval = setInterval(() => {

        count += step;

        if (count >= target) {

            el.innerText = target;

            clearInterval(interval);

        } else {

            el.innerText = Math.floor(count);

        }

    }, 30);

}

// ============================
// PAGE LOAD
// ============================

document.addEventListener("DOMContentLoaded", () => {

    calculateTotal();
    generateQR();
    loadStats();
});