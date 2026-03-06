/* =============================================
   بطاقات الإهداء | سقيا الأمل
   gift-cards.js
   ============================================= */

// ===== بيانات الهدايا =====
const gifts = {
    house: { price: 500, qty: 0, label: '🏠 لبنة إعمار' },
    quran: { price: 3,   qty: 0, label: '📖 مصحف كريم'  },
    book:  { price: 2,   qty: 0, label: '📚 كتاب / قصة' },
    water: { price: 10,  qty: 0, label: '💧 سقيا ماء'   }
};

// ===== تفعيل / إلغاء بطاقة =====
function toggleCard(key) {
    const card   = document.getElementById('card-' + key);
    const qtyDiv = document.getElementById('qty-' + key);

    if (gifts[key].qty === 0) {
        gifts[key].qty = 1;
        card.classList.add('selected');
        qtyDiv.style.display = 'flex';
    } else {
        gifts[key].qty = 0;
        card.classList.remove('selected');
        qtyDiv.style.display = 'none';
    }
    updateTotal();
    updatePreviewGifts();
}

// ===== تغيير الكمية =====
function changeQty(e, key, delta) {
    e.stopPropagation();
    gifts[key].qty = Math.max(1, gifts[key].qty + delta);
    document.getElementById('num-' + key).textContent = gifts[key].qty;
    updateTotal();
    updatePreviewGifts();
}

// ===== تحديث المجموع =====
function updateTotal() {
    let total = 0;
    for (const key in gifts) total += gifts[key].price * gifts[key].qty;
    document.getElementById('totalAmount').textContent = total.toLocaleString();
}

// ===== تحديث هدايا المعاينة =====
function updatePreviewGifts() {
    const container = document.getElementById('pGifts');
    const selected  = Object.entries(gifts).filter(([k, v]) => v.qty > 0);
    container.innerHTML = selected.length === 0
        ? '<span class="preview-gift-tag">اختر هدية أعلاه</span>'
        : selected.map(([k, v]) =>
            `<span class="preview-gift-tag">${v.label} × ${v.qty}</span>`
          ).join('');
}

// ===== تحديث معاينة البطاقة =====
function updatePreview() {
    const name = document.getElementById('receiver').value.trim();
    const msg  = document.getElementById('msg').value.trim();
    document.getElementById('pReceiver').textContent = name || 'اسم المُهدى إليه';
    document.getElementById('pMsg').textContent      = msg  || 'رسالتك الكريمة ستظهر هنا...';
}

// ===== تنظيف رقم الهاتف =====
function cleanPhone(num) {
    return num.replace(/[^0-9]/g, '');
}

// ===== تنبيه جميل =====
function showAlert(msg, focusId) {
    // إزالة أي تنبيه قديم
    const old = document.getElementById('custom-alert');
    if (old) old.remove();

    const div = document.createElement('div');
    div.id = 'custom-alert';
    div.style.cssText = `
        position: fixed;
        top: 90px;
        left: 50%;
        transform: translateX(-50%);
        background: #e74c3c;
        color: white;
        padding: 14px 28px;
        border-radius: 12px;
        font-family: 'Cairo', sans-serif;
        font-weight: 700;
        z-index: 999999;
        font-size: 0.97rem;
        box-shadow: 0 6px 25px rgba(0,0,0,0.25);
        white-space: nowrap;
    `;
    div.textContent = msg;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
    if (focusId) document.getElementById(focusId).focus();
}

// ===== إرسال البطاقة =====
function sendCard() {
    const receiver      = document.getElementById('receiver').value.trim();
    const msg           = document.getElementById('msg').value.trim();
    const donor         = document.getElementById('donor').value.trim();
    const receiverPhone = cleanPhone(document.getElementById('receiverPhone').value.trim());

    // التحقق من البيانات
    if (!receiver) {
        showAlert('⚠️ الرجاء إدخال اسم المُهدى إليه', 'receiver');
        return;
    }
    if (!donor) {
        showAlert('⚠️ الرجاء إدخال اسمك كمتبرع', 'donor');
        return;
    }
    if (!receiverPhone || receiverPhone.length < 9) {
        showAlert('⚠️ الرجاء إدخال رقم واتساب صحيح (بدون + أو 00)', 'receiverPhone');
        return;
    }

    const selected = Object.entries(gifts).filter(([k, v]) => v.qty > 0);
    if (selected.length === 0) {
        showAlert('⚠️ الرجاء اختيار هدية واحدة على الأقل');
        return;
    }

    // حساب المجموع
    let total = 0;
    for (const key in gifts) total += gifts[key].price * gifts[key].qty;

    // بناء رسالة الواتساب
    const giftsLines = selected.map(([k, v]) =>
        `  • ${v.label} × ${v.qty} = ${(v.price * v.qty).toLocaleString()} دينار`
    ).join('\n');

    const waMessage =
        `💝 بطاقة إهداء من سقيا الأمل\n\n` +
        `🌿 إلى: ${receiver}\n\n` +
        (msg ? `💬 الرسالة:\n${msg}\n\n` : '') +
        `🎁 الهدايا المختارة:\n${giftsLines}\n\n` +
        `💰 المجموع الكلي: ${total.toLocaleString()} دينار\n\n` +
        `─────────────────\n` +
        `من: ${donor}\n` +
        `💚 صدقة جارية — مشروع سقيا الأمل\n` +
        `🤝 بإشراف كاف الإنسانية\n` +
        `─────────────────\n` +
        `للتبرع: https://kaaf.net/vch12`;

    const waURL = `https://wa.me/${receiverPhone}?text=${encodeURIComponent(waMessage)}`;

    // ملء بيانات الـ Popup
    document.getElementById('popup-receiver').textContent = receiver;
    document.getElementById('popup-phone').textContent    = '+' + receiverPhone;
    document.getElementById('popup-msg').textContent      = msg || '(بدون رسالة)';
    document.getElementById('popup-total').textContent    = total.toLocaleString();
    document.getElementById('popup-whatsapp-btn').href    = waURL;

    // هدايا الـ Popup
    document.getElementById('popup-gifts').innerHTML = selected.map(([k, v]) =>
        `<span class="popup-gift-tag">${v.label} × ${v.qty} = ${(v.price * v.qty).toLocaleString()} دينار</span>`
    ).join('');

    // عرض الـ Popup
    openPopup('cardPopup');
}

// ===== فتح Popup =====
function openPopup(id) {
    document.getElementById(id).style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// ===== إغلاق Popup التأكيد =====
function closePopup() {
    document.getElementById('cardPopup').style.display = 'none';
    document.body.style.overflow = '';
}

// ===== بعد الضغط على تأكيد الإرسال =====
function showSuccess() {
    setTimeout(() => {
        closePopup();
        const receiver = document.getElementById('receiver').value.trim();
        const phone    = cleanPhone(document.getElementById('receiverPhone').value.trim());
        document.getElementById('success-name').textContent  = receiver;
        document.getElementById('success-phone').textContent = '+' + phone;
        openPopup('successPopup');
    }, 600);
}

// ===== إغلاق Popup النجاح ومسح النموذج =====
function closeSuccess() {
    document.getElementById('successPopup').style.display = 'none';
    document.body.style.overflow = '';

    // مسح الحقول
    ['receiver', 'msg', 'donor', 'receiverPhone', 'phone'].forEach(id => {
        document.getElementById(id).value = '';
    });

    // إعادة تعيين الهدايا
    for (const key in gifts) {
        gifts[key].qty = 0;
        document.getElementById('card-' + key).classList.remove('selected');
        document.getElementById('qty-' + key).style.display = 'none';
        document.getElementById('num-' + key).textContent = '1';
    }

    updateTotal();
    updatePreviewGifts();
    updatePreview();
}

// ===== إغلاق Popup بالضغط خارجه =====
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('cardPopup').addEventListener('click', function(e) {
        if (e.target === this) closePopup();
    });
    document.getElementById('successPopup').addEventListener('click', function(e) {
        if (e.target === this) closeSuccess();
    });

    // تحميل آخر التبرعات
    loadRecentDonations();
});

// ===== آخر التبرعات =====
async function loadRecentDonations() {
    try {
        const res  = await fetch('/api/recent-donations');
        const data = await res.json();
        const container = document.getElementById('recentDonations');

        if (data.success && data.data.length > 0) {
            const names = {
                house:  '🏠 كوخ',
                school: '🏫 مدرسة',
                mosque: '🕌 مسجد',
                well:   '💧 بئر'
            };
            container.innerHTML = data.data.map(d => `
                <div class="col-md-6 col-lg-4">
                    <div class="donation-item">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="fw-bold mb-1">💚 ${d.donor_name}</h6>
                                <p class="text-muted small mb-0">${names[d.category] || d.category}</p>
                            </div>
                            <div class="fw-bold fs-5" style="color:var(--green-main)">
                                $${d.total_amount.toLocaleString()}
                            </div>
                        </div>
                    </div>
                </div>`
            ).join('');
        } else {
            container.innerHTML = `
                <div class="col-12 text-center text-muted py-4">
                    <i class="fas fa-heart fa-2x mb-3 text-danger"></i>
                    <p>كن أول المتبرعين! 💝</p>
                </div>`;
        }
    } catch (e) {
        console.log('لا يوجد اتصال بالخادم');
    }
}