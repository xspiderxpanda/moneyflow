const API_BASE = '/api/transactions';

// ดึง element ต่าง ๆ จากหน้า HTML
const form = document.getElementById('txn-form');
const titleInput = document.getElementById('txn-title');
const typeInput = document.getElementById('txn-type');
const amountInput = document.getElementById('txn-amount');
const dateInput = document.getElementById('txn-date');
const noteInput = document.getElementById('txn-note');

const listBody = document.getElementById('txn-list');
const sumIncomeEl = document.getElementById('sum-income');
const sumExpenseEl = document.getElementById('sum-expense');
const sumBalanceEl = document.getElementById('sum-balance');
const statusEl = document.getElementById('status');

// โหลดข้อมูลทันทีเมื่อหน้า ready
window.addEventListener('DOMContentLoaded', () => {
  // ตั้งค่า default date เป็นวันนี้
  setDefaultDate();
  fetchTransactions();
});

// ตั้งค่า default date เป็นวันนี้ใน input[type="date"]
function setDefaultDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  if (dateInput) {
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }
}

// ฟังก์ชันตั้งข้อความสถานะเล็ก ๆ ด้านล่างฟอร์ม
function setStatus(msg) {
  if (!statusEl) return;
  statusEl.textContent = msg || '';
}

// ดึงข้อมูลทั้งหมดจาก backend
async function fetchTransactions() {
  try {
    setStatus('กำลังโหลดข้อมูล...');
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ');

    const data = await res.json();
    const { summary, transactions } = data;

    renderSummary(summary);
    renderTable(transactions);

    if (!transactions.length) {
      setStatus('ยังไม่มีรายการ');
      showToast('ยังไม่มีรายการ', 'warning');
    } else {
      setStatus('');
    }
  } catch (err) {
    console.error(err);
    setStatus('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    showToast('เกิดข้อผิดพลาดในการโหลดข้อมูล', 'error');
  }
}

// แสดงสรุปยอดด้านบน
function renderSummary(summary) {
  const { income = 0, expense = 0, balance = 0 } = summary || {};

  sumIncomeEl.textContent = formatNumber(income);
  sumExpenseEl.textContent = formatNumber(expense);
  sumBalanceEl.textContent = formatNumber(balance);

  // รีเซ็ตสีเก่าก่อน
  sumBalanceEl.classList.remove(
    'text-orange-300',
    'text-rose-600',
    'text-green-300',
    'text-slate-200'
  );

  // เปลี่ยนสีตามสถานะยอดสุทธิ
  if (balance > 0) {
    sumBalanceEl.classList.add('text-orange-300');
  } else if (balance < 0) {
    sumBalanceEl.classList.add('text-rose-600');
  } else {
    sumBalanceEl.classList.add('text-slate-200');
  }
}

// แสดงรายการในตาราง
function renderTable(transactions) {
  listBody.innerHTML = '';

  transactions.forEach((t) => {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-slate-800/80 hover:bg-slate-900';

    // ชื่อรายการ
    const tdTitle = document.createElement('td');
    tdTitle.className = 'px-3 py-2 text-slate-100';
    tdTitle.textContent = t.title;

    // ประเภท
    const tdType = document.createElement('td');
    tdType.className = 'px-3 py-2 text-center';
    const typeBadge = document.createElement('span');
    if (t.type === 'income') {
      typeBadge.textContent = 'รายรับ';
      typeBadge.className =
        'inline-flex px-2 py-1 text-xs rounded-full bg-emerald-500/20 text-emerald-200';
    } else {
      typeBadge.textContent = 'รายจ่าย';
      typeBadge.className =
        'inline-flex px-2 py-1 text-xs rounded-full bg-rose-500/20 text-rose-200';
    }
    tdType.appendChild(typeBadge);

    // จำนวนเงิน
    const tdAmount = document.createElement('td');
    tdAmount.className = 'px-3 py-2 text-right font-semibold text-slate-100';
    tdAmount.textContent = formatNumber(t.amount);

    // วันที่
    const tdDate = document.createElement('td');
    tdDate.className = 'px-3 py-2 text-center text-xs text-slate-400';
    tdDate.textContent = formatDate(t.date);

    // หมายเหตุ
    const tdNote = document.createElement('td');
    tdNote.className = 'px-3 py-2 text-xs text-slate-300';
    tdNote.textContent = t.note || '-';

    // ปุ่มลบ
    const tdActions = document.createElement('td');
    tdActions.className = 'px-3 py-2 text-right';

    const delBtn = document.createElement('button');
    delBtn.textContent = 'ลบ';
    delBtn.className =
      'text-xs px-3 py-1 rounded-md bg-rose-500 text-white hover:bg-rose-600';
    delBtn.addEventListener('click', () => {
      handleDelete(t._id);
    });

    tdActions.appendChild(delBtn);

    tr.appendChild(tdTitle);
    tr.appendChild(tdType);
    tr.appendChild(tdAmount);
    tr.appendChild(tdDate);
    tr.appendChild(tdNote);
    tr.appendChild(tdActions);

    listBody.appendChild(tr);
  });
}

// จัด format ตัวเลขง่าย ๆ
function formatNumber(num) {
  if (num == null) return '0';
  return Number(num).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// แปลงวันที่จาก ISO ให้สวยขึ้น
function formatDate(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';

  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy}`;
}

// จัดการ submit ฟอร์มเพิ่มรายการ
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const type = typeInput.value;
  const amount = Number(amountInput.value);
  const date = dateInput.value;
  const note = noteInput.value.trim();

  if (!title || !type || isNaN(amount)) {
    setStatus('กรุณากรอกข้อมูลให้ครบ');
    showToast('กรุณากรอกข้อมูลให้ครบ', 'warning');
    return;
  }

  const payload = {
    title,
    type,
    amount,
    date: date || undefined,
    note: note || undefined,
  };

  try {
    setStatus('กำลังบันทึก...');
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      console.error('Create error:', errBody || res.statusText);
      const msg = errBody?.message || 'บันทึกไม่สำเร็จ';
      setStatus(msg);
      showToast(msg, 'error');
      return;
    }

    // เคลียร์ฟอร์ม (เว้นวันที่ไว้)
    titleInput.value = '';
    amountInput.value = '';
    noteInput.value = '';

    setStatus('บันทึกสำเร็จ');
    showToast('บันทึกสำเร็จ', 'success');
    await fetchTransactions();
  } catch (err) {
    console.error(err);
    setStatus('เกิดข้อผิดพลาดในการบันทึก');
    showToast('เกิดข้อผิดพลาดในการบันทึก', 'error');
  }
});

// ฟังก์ชันลบรายการ
async function handleDelete(id) {
  const ok = confirm('ต้องการลบรายการนี้จริง ๆ หรือไม่?');
  if (!ok) return;

  try {
    setStatus('กำลังลบ...');
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      console.error('Delete error:', errBody || res.statusText);
      const msg = errBody?.message || 'ลบไม่สำเร็จ';
      setStatus(msg);
      showToast(msg, 'error');
      return;
    }

    setStatus('ลบสำเร็จ');
    showToast('ลบสำเร็จ', 'success');
    await fetchTransactions();
  } catch (err) {
    console.error(err);
    setStatus('เกิดข้อผิดพลาดในการลบ');
    showToast('เกิดข้อผิดพลาดในการลบ', 'error');
  }
}


function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className =
    "flex items-center gap-3 px-5 py-3 rounded-full text-sm font-medium shadow-lg animate-fade-in-up inline-flex";

  // ไอคอน + สีตามประเภท
  let icon = "";
  if (type === 'success') {
    toast.className += " bg-emerald-500/20 text-emerald-200";
    icon = "<i class='fa-regular fa-circle-check'></i> ";
  } else if (type === 'error') {
    toast.className += " bg-rose-500/20 text-red-200";
    icon = "<i class='fa-regular fa-circle-xmark'></i> ";
  } else if (type === 'warning') {
    toast.className += " bg-orange-500/20 text-orange-200";
    icon = "<i class='fa-regular fa-triangle-exclamation'></i>";
  } else {
    toast.className += " bg-slate-500/20 text-slate-200";
    icon = "<i class='fa-solid fa-exclamation'></i>";
  }

  // สร้างโครงสร้าง Toast
  toast.innerHTML = `
    <span class="text-lg">${icon}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // ลบเองหลัง 2.5 วิ
  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

