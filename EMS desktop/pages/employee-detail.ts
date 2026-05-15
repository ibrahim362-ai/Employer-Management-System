import { employeeService } from '../services/employee.service.js';
import { formatCurrency, formatDate } from '../utils/helpers.js';

export class EmployeeDetailPage {
  private container: HTMLElement;

  constructor() {
    this.container = document.getElementById('employeeDetailContent') as HTMLElement;
    
    document.addEventListener('viewEmployee', ((e: CustomEvent) => {
      this.renderEmployee(e.detail);
    }) as EventListener);
  }

  private renderEmployee(id: string) {
    if (!this.container) return;

    const employee = employeeService.getEmployeeById(id);
    if (!employee) {
      this.container.innerHTML = `
        <div class="empty-state glass-panel">
            <i class="ph-duotone ph-user-minus"></i>
            <h3>Employee not found</h3>
            <p>The employee you are looking for does not exist.</p>
        </div>`;
      return;
    }

    const defaultImg = "https://ui-avatars.com/api/?name=" + encodeURIComponent(employee.fullName) + "&background=random";
    const imgUrl = employee.photoDataUrl || defaultImg;

    this.container.innerHTML = `
      <div class="profile-header-card glass-panel">
        <div class="profile-image-section">
          <img src="${imgUrl}" alt="${employee.fullName}" class="profile-img-large" id="profileImage">
          <button class="btn btn-secondary upload-photo-btn" id="uploadPhotoBtn">
            <i class="ph ph-camera-plus"></i> Upload Photo
          </button>
          <input type="file" id="photoFileInput" class="file-input" accept="image/*" style="display: none;">
        </div>
        <div class="profile-main-info">
          <h2>${employee.fullName}</h2>
          <p>${employee.position} at ${employee.department}</p>
          <div style="display: flex; gap: 12px;">
            <button class="btn btn-primary glass-btn edit-profile-btn" id="editProfileBtn">
              <i class="ph ph-pencil-simple"></i> Edit Profile
            </button>
            <button class="btn btn-secondary contact-btn" data-email="${employee.email}">
              <i class="ph ph-envelope-simple"></i> Contact
            </button>
          </div>
        </div>
      </div>

      <div id="viewSection" class="detail-cards-grid">
        <div class="settings-card glass-panel" style="flex-direction: column;">
          <h3 class="section-title mb-4"><i class="ph-duotone ph-identification-card"></i> Personal Details</h3>
          <ul class="info-list">
            <li>
              <div class="info-icon"><i class="ph-fill ph-user"></i></div>
              <div class="info-data">
                <span class="info-label">Full Name</span>
                <span class="info-value">${employee.fullName}</span>
              </div>
            </li>
            <li>
              <div class="info-icon"><i class="ph-fill ph-envelope"></i></div>
              <div class="info-data">
                <span class="info-label">Email Address</span>
                <span class="info-value"><a href="mailto:${employee.email}" class="link-btn">${employee.email}</a></span>
              </div>
            </li>
            <li>
              <div class="info-icon"><i class="ph-fill ph-phone"></i></div>
              <div class="info-data">
                <span class="info-label">Phone Number</span>
                <span class="info-value">${employee.phone}</span>
              </div>
            </li>
            <li>
              <div class="info-icon"><i class="ph-fill ph-calendar-blank"></i></div>
              <div class="info-data">
                <span class="info-label">Age</span>
                <span class="info-value">${employee.age} years old</span>
              </div>
            </li>
          </ul>
        </div>

        <div class="settings-card glass-panel" style="flex-direction: column;">
          <h3 class="section-title mb-4"><i class="ph-duotone ph-briefcase"></i> Employment Details</h3>
          <ul class="info-list">
            <li>
              <div class="info-icon"><i class="ph-fill ph-fingerprint"></i></div>
              <div class="info-data">
                <span class="info-label">Employee ID</span>
                <span class="info-value" style="font-family: monospace;">${employee.id}</span>
              </div>
            </li>
            <li>
              <div class="info-icon"><i class="ph-fill ph-buildings"></i></div>
              <div class="info-data">
                <span class="info-label">Department & Role</span>
                <span class="info-value">${employee.department} • ${employee.position}</span>
              </div>
            </li>
            <li>
              <div class="info-icon"><i class="ph-fill ph-currency-dollar"></i></div>
              <div class="info-data">
                <span class="info-label">Annual Salary</span>
                <span class="info-value">${formatCurrency(employee.salary)}</span>
              </div>
            </li>
            <li>
              <div class="info-icon"><i class="ph-fill ph-calendar-plus"></i></div>
              <div class="info-data">
                <span class="info-label">Joining Date</span>
                <span class="info-value">${formatDate(employee.joinDate)}</span>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div id="editSection" style="display: none;">
        <div class="form-container glass-panel">
          <form id="editEmployeeForm" class="employee-form">
            <div class="form-grid">
              <div class="form-group">
                <label for="editFullName">Full Name *</label>
                <input type="text" id="editFullName" name="fullName" required placeholder="John Doe" value="${employee.fullName}">
              </div>
              <div class="form-group">
                <label for="editEmail">Email Address *</label>
                <input type="email" id="editEmail" name="email" required placeholder="john@example.com" value="${employee.email}">
              </div>
              <div class="form-group">
                <label for="editPhone">Phone Number *</label>
                <input type="tel" id="editPhone" name="phone" required placeholder="+1 (555) 000-0000" value="${employee.phone}">
              </div>
              <div class="form-group">
                <label for="editAge">Age *</label>
                <input type="number" id="editAge" name="age" required min="18" max="100" placeholder="25" value="${employee.age}">
              </div>
              <div class="form-group">
                <label for="editDepartment">Department *</label>
                <input type="text" id="editDepartment" name="department" required placeholder="Engineering" value="${employee.department}">
              </div>
              <div class="form-group">
                <label for="editPosition">Position *</label>
                <input type="text" id="editPosition" name="position" required placeholder="Senior Developer" value="${employee.position}">
              </div>
              <div class="form-group">
                <label for="editSalary">Annual Salary *</label>
                <input type="number" id="editSalary" name="salary" required min="0" placeholder="75000" value="${employee.salary}">
              </div>
              <div class="form-group">
                <label for="editJoinDate">Join Date *</label>
                <input type="date" id="editJoinDate" name="joinDate" required value="${employee.joinDate}">
              </div>
            </div>

            <div class="form-actions">
              <button type="button" id="cancelEditBtn" class="btn btn-secondary">Cancel</button>
              <button type="submit" class="btn btn-primary glass-btn">
                <i class="ph ph-check"></i> Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    const contactBtn = this.container.querySelector('.contact-btn');
    if (contactBtn) {
      contactBtn.addEventListener('click', (e) => {
        const email = (e.currentTarget as HTMLElement).getAttribute('data-email');
        if (email) window.location.href = `mailto:${email}`;
      });
    }

    // Edit profile button
    const editProfileBtn = this.container.querySelector('#editProfileBtn');
    if (editProfileBtn) {
      editProfileBtn.addEventListener('click', () => {
        const viewSection = this.container.querySelector('#viewSection') as HTMLElement;
        const editSection = this.container.querySelector('#editSection') as HTMLElement;
        if (viewSection && editSection) {
          viewSection.style.display = 'none';
          editSection.style.display = 'block';
        }
      });
    }

    // Cancel edit button
    const cancelEditBtn = this.container.querySelector('#cancelEditBtn');
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', () => {
        const viewSection = this.container.querySelector('#viewSection') as HTMLElement;
        const editSection = this.container.querySelector('#editSection') as HTMLElement;
        if (viewSection && editSection) {
          viewSection.style.display = 'block';
          editSection.style.display = 'none';
        }
      });
    }

    // Edit form submit
    const editForm = this.container.querySelector('#editEmployeeForm') as HTMLFormElement;
    if (editForm) {
      editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const updatedEmployee: any = {
          ...employee,
          fullName: (this.container.querySelector('#editFullName') as HTMLInputElement).value,
          email: (this.container.querySelector('#editEmail') as HTMLInputElement).value,
          phone: (this.container.querySelector('#editPhone') as HTMLInputElement).value,
          age: parseInt((this.container.querySelector('#editAge') as HTMLInputElement).value),
          department: (this.container.querySelector('#editDepartment') as HTMLInputElement).value,
          position: (this.container.querySelector('#editPosition') as HTMLInputElement).value,
          salary: parseFloat((this.container.querySelector('#editSalary') as HTMLInputElement).value),
          joinDate: (this.container.querySelector('#editJoinDate') as HTMLInputElement).value,
          updatedAt: Date.now()
        };

        try {
          await employeeService.updateEmployee(updatedEmployee);
          const { showToast } = await import('../utils/helpers.js');
          showToast('Employee updated successfully', 'success');
          this.renderEmployee(id);
        } catch (error) {
          const { showToast } = await import('../utils/helpers.js');
          showToast('Failed to update employee', 'error');
        }
      });
    }

    // Photo upload
    const uploadPhotoBtn = this.container.querySelector('#uploadPhotoBtn');
    const photoFileInput = this.container.querySelector('#photoFileInput') as HTMLInputElement;
    const profileImage = this.container.querySelector('#profileImage') as HTMLImageElement;

    if (uploadPhotoBtn && photoFileInput) {
      uploadPhotoBtn.addEventListener('click', () => photoFileInput.click());

      photoFileInput.addEventListener('change', async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          try {
            const reader = new FileReader();
            reader.onload = async (event) => {
              const photoDataUrl = event.target?.result as string;
              
              // Update employee with new photo
              const updatedEmployee = { ...employee, photoDataUrl };
              await employeeService.updateEmployee(updatedEmployee);
              
              // Update image display
              if (profileImage) {
                profileImage.src = photoDataUrl;
              }
              
              const { showToast } = await import('../utils/helpers.js');
              showToast('Profile photo updated successfully', 'success');
            };
            reader.readAsDataURL(file);
          } catch (error) {
            const { showToast } = await import('../utils/helpers.js');
            showToast('Failed to upload photo', 'error');
          }
        }
      });
    }
  }
}
