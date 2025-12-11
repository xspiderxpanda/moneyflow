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
  dateInput.value = `${yyyy}-${mm}-${dd}`;
}

// ฟังก์ชันตั้งข้อความสถานะด้านล่าง
function setStatus(msg) {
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
    } else {
      setStatus('');
    }
  } catch (err) {
    console.error(err);
    setStatus('เกิดข้อผิดพลาดในการโหลดข้อมูล');
  }
}

// แสดงสรุปยอดด้านบน
function renderSummary(summary) {
  const { income = 0, expense = 0, balance = 0 } = summary || {};

  sumIncomeEl.textContent = formatNumber(income);
  sumExpenseEl.textContent = formatNumber(expense);
  sumBalanceEl.textContent = formatNumber(balance);

  // เปลี่ยนสีตามสถานะยอดสุทธิ (ถ้าอยาก)
  if (balance > 0) {
    sumBalanceEl.classList.remove('text-rose-600');
    sumBalanceEl.classList.add('text-orange-300');
  } else if (balance < 0) {
    sumBalanceEl.classList.remove('text-green-300');
    sumBalanceEl.classList.add('text-rose-600');
  }
}

// แสดงรายการในตาราง
function renderTable(transactions) {
  listBody.innerHTML = '';

  transactions.forEach((t) => {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-slate-100 hover:bg-slate-50';

    // ชื่อรายการ
    const tdTitle = document.createElement('td');
    tdTitle.className = 'px-3 py-2';
    tdTitle.textContent = t.title;

    // ประเภท
    const tdType = document.createElement('td');
    tdType.className = 'px-3 py-2 text-center';
    const typeBadge = document.createElement('span');
    if (t.type === 'income') {
      typeBadge.textContent = 'รายรับ';
      typeBadge.className =
        'inline-flex px-2 py-1 text-xs rounded-full bg-green-100 text-green-700';
    } else {
      typeBadge.textContent = 'รายจ่าย';
      typeBadge.className =
        'inline-flex px-2 py-1 text-xs rounded-full bg-rose-100 text-rose-700';
    }
    tdType.appendChild(typeBadge);

    // จำนวนเงิน
    const tdAmount = document.createElement('td');
    tdAmount.className = 'px-3 py-2 text-right font-semibold';
    tdAmount.textContent = formatNumber(t.amount);

    // วันที่
    const tdDate = document.createElement('td');
    tdDate.className = 'px-3 py-2 text-center text-sm text-slate-600';
    tdDate.textContent = formatDate(t.date);

    // หมายเหตุ
    const tdNote = document.createElement('td');
    tdNote.className = 'px-3 py-2 text-sm text-slate-700';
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
      setStatus(errBody?.message || 'บันทึกไม่สำเร็จ');
      return;
    }

    // เคลียร์ฟอร์ม (เว้นวันที่ไว้)
    titleInput.value = '';
    amountInput.value = '';
    noteInput.value = '';

    setStatus('บันทึกสำเร็จ');
    await fetchTransactions();
  } catch (err) {
    console.error(err);
    setStatus('เกิดข้อผิดพลาดในการบันทึก');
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
      setStatus(errBody?.message || 'ลบไม่สำเร็จ');
      return;
    }

    setStatus('ลบสำเร็จ');
    await fetchTransactions();
  } catch (err) {
    console.error(err);
    setStatus('เกิดข้อผิดพลาดในการลบ');
  }
}
