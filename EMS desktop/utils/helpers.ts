export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

export const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info'): void => {
  const toast = document.getElementById('toast');
  if (toast) {
    const msgEl = toast.querySelector('.toast-message');
    if (msgEl) msgEl.textContent = message;
    
    const iconEl = toast.querySelector('i');
    if (iconEl) {
      iconEl.className = 'ph-fill';
      if (type === 'success') iconEl.classList.add('ph-check-circle');
      else if (type === 'error') iconEl.classList.add('ph-warning-circle');
      else iconEl.classList.add('ph-info');
    }

    toast.className = `toast glass-panel show ${type}`;
    setTimeout(() => {
      toast.className = 'toast glass-panel';
    }, 3000);
  }
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};
