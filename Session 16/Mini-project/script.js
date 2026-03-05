/*
PHÂN TÍCH
- Quản lý danh sách nhân viên
- Mỗi nhân viên là 1 object: {id, full_name, email, date_of_birth, position}
- Flag editing_index: -1 = thêm mới, >= 0 = đang sửa
- 6 Chức năng chính: Thêm, Xem, Sửa, Xóa, Hủy, Cập nhật thống kê
*/

// ==================== DỮ LIỆU ====================
let employees = [
  {
    id: 1,
    full_name: "Nguyễn Văn A",
    email: "a.nguyen@example.com",
    date_of_birth: "1995-01-01",
    position: "Nhân viên",
  },
  {
    id: 2,
    full_name: "Trần Thị B",
    email: "b.tran@example.com",
    date_of_birth: "1993-03-12",
    position: "Trưởng nhóm",
  },
  {
    id: 3,
    full_name: "Lê Văn C",
    email: "c.le@example.com",
    date_of_birth: "1990-07-20",
    position: "Trưởng phòng",
  },
];

let editing_index = -1;
let next_id = 4;

// ==================== DOM ELEMENTS ====================
const form = document.querySelector(".form-section form");
const formSection = document.querySelector(".form-section");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const dateInput = document.getElementById("dateOfBirth");
const positionSelect = document.getElementById("position");
const tableBody = document.querySelector("tbody");
const badge = document.querySelector(".badge");
const footerSpan = document.querySelector(".footer span");
const submitBtn = form.querySelector(".btn-primary");
const cancelBtn = form.querySelector(".btn-secondary");

// Tạo tiêu đề form
let formTitle = formSection.querySelector("h2");
if (!formTitle) {
  formSection.insertAdjacentHTML("afterbegin", '<h2 id="form-title">Thêm Nhân Viên Mới</h2>');
  formTitle = document.getElementById("form-title");
}

// Tạo error elements
const formGroups = form.querySelectorAll(".form-group");
const errors = {};
if (formGroups.length >= 4) {
  ["fullName", "email", "dateOfBirth", "position"].forEach((name, i) => {
    const errorSpan = document.createElement("span");
    errorSpan.className = "error";
    formGroups[i].appendChild(errorSpan);
    errors[name] = errorSpan;
  });
}

cancelBtn.textContent = "Hủy";
cancelBtn.type = "button";
cancelBtn.classList.add("hidden");

// ==================== 6 CHỨC NĂNG CHÍNH ====================

// Chức năng 1: Thêm nhân viên mới
function addEmployee(e) {
  e.preventDefault();

  // Validation
  let isValid = true;
  Object.keys(errors).forEach(key => errors[key].textContent = "");
  [fullNameInput, emailInput, dateInput, positionSelect].forEach(el => el.classList.remove("input-error"));

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const dob = dateInput.value;
  const position = positionSelect.value;

  if (fullName === "") {
    fullNameInput.classList.add("input-error");
    errors.fullName.textContent = "Họ tên không được để trống";
    isValid = false;
  }

  if (email === "") {
    emailInput.classList.add("input-error");
    errors.email.textContent = "Email không được để trống";
    isValid = false;
  } else {
    const atIndex = email.indexOf("@");
    if (atIndex === -1 || atIndex === 0 || atIndex === email.length - 1 || email.slice(atIndex + 1).indexOf(".") === -1) {
      emailInput.classList.add("input-error");
      errors.email.textContent = "Email không đúng định dạng";
      isValid = false;
    }
  }

  if (dob === "") {
    dateInput.classList.add("input-error");
    errors.dateOfBirth.textContent = "Ngày sinh không được để trống";
    isValid = false;
  }

  if (position === "") {
    positionSelect.classList.add("input-error");
    errors.position.textContent = "Vui lòng chọn chức vụ";
    isValid = false;
  }

  if (!isValid) return;

  // Thêm hoặc cập nhật
  if (editing_index === -1) {
    employees.push({
      id: next_id,
      full_name: fullName,
      email: email,
      date_of_birth: dob,
      position: position,
    });
    next_id++;
  } else {
    employees[editing_index].full_name = fullName;
    employees[editing_index].email = email;
    employees[editing_index].date_of_birth = dob;
    employees[editing_index].position = position;
  }

  displayEmployees();
  cancelEditEmployee();
}

// Chức năng 2: Hiển thị danh sách nhân viên
function displayEmployees() {
  let html = "";
  employees.forEach((emp, index) => {
    const [year, month, day] = emp.date_of_birth.split("-");
    html += `
            <tr>
                <td>${emp.id}</td>
                <td>${emp.full_name}</td>
                <td>${emp.email}</td>
                <td>${day}/${month}/${year}</td>
                <td>${emp.position}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-sm btn-edit" onclick="editEmployee(${index})">Sửa</button>
                        <button class="btn btn-sm btn-delete" onclick="deleteEmployee(${index})">Xóa</button>
                    </div>
                </td>
            </tr>
        `;
  });
  tableBody.innerHTML = html;
  updateStats();
}

// Chức năng 3: Sửa thông tin nhân viên
function editEmployee(index) {
  editing_index = index;
  const emp = employees[index];

  fullNameInput.value = emp.full_name;
  emailInput.value = emp.email;
  dateInput.value = emp.date_of_birth;
  positionSelect.value = emp.position;

  Object.keys(errors).forEach(key => errors[key].textContent = "");
  [fullNameInput, emailInput, dateInput, positionSelect].forEach(el => el.classList.remove("input-error"));

  formTitle.textContent = "Chỉnh Sửa Nhân Viên";
  submitBtn.textContent = "Cập Nhật";
  cancelBtn.classList.remove("hidden");

  formSection.scrollIntoView({ behavior: "smooth" });
}

// Chức năng 4: Xóa nhân viên
function deleteEmployee(index) {
  const emp = employees[index];
  if (!confirm(`Bạn có chắc muốn xóa nhân viên: ${emp.full_name}?`)) return;

  employees.splice(index, 1);

  if (editing_index === index) {
    cancelEditEmployee();
  } else if (editing_index > index) {
    editing_index--;
  }

  displayEmployees();
}

// Chức năng 5: Hủy chỉnh sửa
function cancelEditEmployee() {
  form.reset();
  editing_index = -1;
  formTitle.textContent = "Thêm Nhân Viên Mới";
  submitBtn.textContent = "Thêm Nhân Viên";
  cancelBtn.classList.add("hidden");
  Object.keys(errors).forEach(key => errors[key].textContent = "");
  [fullNameInput, emailInput, dateInput, positionSelect].forEach(el => el.classList.remove("input-error"));
}

// Chức năng 6: Cập nhật thống kê
function updateStats() {
  const total = employees.length;
  badge.textContent = `${total} nhân viên`;
  footerSpan.textContent = `Tổng số nhân viên: ${total}`;
}

// ==================== SỰ KIỆN ====================
form.addEventListener("submit", addEmployee);
cancelBtn.addEventListener("click", cancelEditEmployee);

// Khởi tạo
displayEmployees();
cancelEditEmployee();