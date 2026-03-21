(async function() {
    const res = await fetch('data.json');
    let employees = await res.json();
    let selectedId = employees[0]?.id || -1;

    const list = document.querySelector('.emp-list-items');
    const info = document.querySelector('.emp-detail-info');
    const modal = document.querySelector('.modal');
    const form = document.querySelector('.emp-form');
    const search = document.getElementById('searchInput');
    const sort = document.getElementById('sortSelect');
    const totalEl = document.getElementById('totalEmployees');
    const avgEl = document.getElementById('avgSalary');

    const updateStats = () => {
        totalEl.textContent = employees.length;
        const avg = employees.length ? Math.round(employees.reduce((s, e) => s + (Number(e.salary) || 0), 0) / employees.length) : 0;
        avgEl.textContent = `₱${avg.toLocaleString()}`;
    };

    const render = () => {
        let filtered = [...employees];
        const q = search.value.toLowerCase();
        if (q) {
            filtered = filtered.filter(e => e.firstName.toLowerCase().includes(q) || e.lastName.toLowerCase().includes(q));
        }

        const s = sort.value;
        if (s === 'name') filtered.sort((a, b) => a.firstName.localeCompare(b.firstName));
        if (s === 'salary') filtered.sort((a, b) => a.salary - b.salary);
        if (s === 'salaryDesc') filtered.sort((a, b) => b.salary - a.salary);

        list.innerHTML = filtered.length ? filtered.map(e => `
            <span class="emp-item ${e.id === selectedId ? 'selected' : ''}" id="${e.id}">
                <span>${e.firstName} ${e.lastName}</span>
                <i class="emp-delete" onclick="event.stopPropagation(); delEmp(${e.id})">x</i>
            </span>`).join('') : '<div class="no-results">No employees found</div>';

        const emp = employees.find(e => e.id === selectedId);
        info.innerHTML = emp ? `
            <img src="${emp.imageUrl || 'https://via.placeholder.com/150'}" onerror="this.src='https://via.placeholder.com/150'"/>
            <span class="emp-detail-heading">${emp.firstName} ${emp.lastName}</span>
            <span class="salary">₱${parseInt(emp.salary).toLocaleString()}</span>
            <span><strong>Email:</strong> ${emp.email}</span>
            <span><strong>Address:</strong> ${emp.address}</span>
            <span><strong>Age:</strong> ${emp.age || 'N/A'} years</span>
            <div class="emp-detail-actions">
                <button class="delete-detail-btn" onclick="delEmp(${emp.id})">Delete Profile</button>
            </div>` : '<div class="empty-state">Select an employee</div>';
    };

    // Modal Control
    document.querySelector(".add-btn").onclick = () => modal.style.display = "flex";
    document.querySelector(".cancel-btn").onclick = () => { modal.style.display = "none"; form.reset(); };

    // Add Employee Logic
    form.onsubmit = e => {
        e.preventDefault();
        const f = new FormData(form);
        const emp = { 
            id: Date.now(), 
            firstName: f.get('firstName'),
            lastName: f.get('lastName'),
            imageUrl: f.get('imageUrl'),
            email: f.get('email'),
            salary: Number(f.get('salary')),
            address: f.get('address'),
            // Calculate age based on current year 2026
            age: 2026 - parseInt(f.get('dob').split('-')[0]) 
        };
        employees.push(emp);
        render(); 
        updateStats(); 
        modal.style.display = "none"; 
        form.reset();
    };

    window.delEmp = id => {
        if (!confirm("Remove this employee?")) return;
        employees = employees.filter(e => e.id !== id);
        if (selectedId === id) selectedId = employees[0]?.id || -1;
        render(); updateStats();
    };

    list.onclick = e => {
        const item = e.target.closest(".emp-item");
        if (item) {
            selectedId = +item.id;
            render();
        }
    };

    search.oninput = render;
    sort.onchange = render;
    render(); 
    updateStats();
})();