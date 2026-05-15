export interface Employee {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  age: number;
  position: string;
  department: string;
  salary: number;
  joinDate: string;
  photoDataUrl?: string; // base64 encoded image
  createdAt: number;
  updatedAt: number;
}
