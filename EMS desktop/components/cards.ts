import { Employee } from '../models/employee.model.js';
import { formatCurrency } from '../utils/helpers.js';

export class CardComponent {
  static createEmployeeCard(employee: Employee): string {
    const defaultImg = "https://ui-avatars.com/api/?name=" + encodeURIComponent(employee.fullName) + "&background=random";
    const imgUrl = employee.photoDataUrl || defaultImg;
    
    return `
      <div class="employee-card glass-panel modern-card">
        <div class="card-image-wrapper">
          <img src="${imgUrl}" alt="${employee.fullName}" class="card-image">
          <div class="card-overlay">
            <button class="action-btn view-btn" data-id="${employee.id}">
              <i class="ph ph-eye"></i> View
            </button>
          </div>
        </div>
        
        <div class="card-content">
          <div class="card-header-info">
            <div>
              <h4 class="card-title">${employee.fullName}</h4>
              <p class="card-email">${employee.email}</p>
            </div>
          </div>
          
          <div class="card-details">
            <div class="detail-item">
              <i class="ph-duotone ph-briefcase"></i>
              <span>${employee.position}</span>
            </div>
            <div class="detail-item">
              <i class="ph-duotone ph-buildings"></i>
              <span>${employee.department}</span>
            </div>
            <div class="detail-item">
              <i class="ph-duotone ph-currency-dollar"></i>
              <span>${formatCurrency(employee.salary)}</span>
            </div>
          </div>
        </div>
        
        <div class="card-actions">
          <button class="action-icon-btn edit-row-btn" data-id="${employee.id}" title="Edit">
            <i class="ph ph-pencil-simple"></i>
          </button>
          <button class="action-icon-btn delete-btn danger" data-id="${employee.id}" title="Delete">
            <i class="ph ph-trash"></i>
          </button>
        </div>
      </div>
    `;
  }

  static createCompactCard(employee: Employee): string {
    const defaultImg = "https://ui-avatars.com/api/?name=" + encodeURIComponent(employee.fullName) + "&background=random";
    const imgUrl = employee.photoDataUrl || defaultImg;
    
    return `
      <div class="compact-card">
        <div class="compact-info">
          <img src="${imgUrl}" alt="${employee.fullName}" class="compact-avatar">
          <div>
            <h4 style="font-size: 0.95rem; font-weight: 600;">${employee.fullName}</h4>
            <p style="font-size: 0.8rem; color: var(--text-muted);">${employee.position}</p>
          </div>
        </div>
        <div>
          <button class="action-icon-btn view-btn" style="width: 28px; height: 28px;" data-id="${employee.id}">
            <i class="ph ph-arrow-right"></i>
          </button>
        </div>
      </div>
    `;
  }

  static createEmployeeTableRow(employee: Employee): string {
    const defaultImg = "https://ui-avatars.com/api/?name=" + encodeURIComponent(employee.fullName) + "&background=random";
    const imgUrl = employee.photoDataUrl || defaultImg;
    
    return `
      <tr class="employee-row" data-id="${employee.id}">
        <td>
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${imgUrl}" alt="" style="width: 36px; height: 36px; border-radius: 10px; object-fit: cover;">
            <div>
              <div style="font-weight: 600;" class="employee-name">${employee.fullName}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${employee.email}</div>
            </div>
          </div>
        </td>
        <td>
          <span class="role-badge" style="background: var(--bg-main); color: var(--text-main); border: 1px solid var(--border-solid);" class="employee-position">${employee.position}</span>
        </td>
        <td class="employee-department">${employee.department}</td>
        <td style="font-weight: 500;" class="employee-salary">${formatCurrency(employee.salary)}</td>
        <td>
          <div style="display: flex; gap: 8px;">
            <button class="action-icon-btn view-btn" data-id="${employee.id}" title="View"><i class="ph ph-eye"></i></button>
            <button class="action-icon-btn edit-row-btn" data-id="${employee.id}" title="Edit"><i class="ph ph-pencil-simple"></i></button>
            <button class="action-icon-btn danger delete-btn" data-id="${employee.id}" title="Delete"><i class="ph ph-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  }
}
