#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Utility functions for Employer Management System
"""

import os
import json
import datetime
import re
from pathlib import Path

# Configuration file path
CONFIG_PATH = os.path.join(os.path.dirname(__file__), 'config.json')

class Config:
    """Configuration manager"""
    _config = None
    
    @classmethod
    def load(cls):
        """Load configuration from JSON file"""
        if cls._config is None:
            try:
                with open(CONFIG_PATH, 'r') as f:
                    cls._config = json.load(f)
            except FileNotFoundError:
                cls._config = {}
        return cls._config
    
    @classmethod
    def get(cls, key, default=None):
        """Get configuration value by key (supports dot notation)"""
        config = cls.load()
        keys = key.split('.')
        value = config
        for k in keys:
            if isinstance(value, dict):
                value = value.get(k)
            else:
                return default
        return value if value is not None else default

class Validator:
    """Input validation utilities"""
    
    @staticmethod
    def is_valid_email(email):
        """Validate email format"""
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return re.match(pattern, email) is not None
    
    @staticmethod
    def is_valid_phone(phone):
        """Validate phone number format"""
        # Remove common separators
        cleaned = re.sub(r'[\s\-\(\)\.]+', '', phone)
        # Check if it's 10+ digits
        return len(cleaned) >= 10 and cleaned.isdigit()
    
    @staticmethod
    def is_valid_salary(salary):
        """Validate salary value"""
        try:
            sal = float(salary)
            return sal >= 0
        except (ValueError, TypeError):
            return False
    
    @staticmethod
    def is_valid_age(age):
        """Validate age value"""
        try:
            age_int = int(age)
            return 18 <= age_int <= 100
        except (ValueError, TypeError):
            return False
    
    @staticmethod
    def is_valid_name(name):
        """Validate name format"""
        return len(name.strip()) >= 2 and len(name.strip()) <= 100

class Formatter:
    """Data formatting utilities"""
    
    @staticmethod
    def format_currency(amount):
        """Format amount as currency"""
        try:
            return f"₹{float(amount):,.2f}"
        except (ValueError, TypeError):
            return "₹0.00"
    
    @staticmethod
    def format_date(date_string):
        """Format ISO date string to readable format"""
        try:
            dt = datetime.datetime.fromisoformat(date_string)
            return dt.strftime("%d %b %Y, %H:%M")
        except (ValueError, TypeError):
            return "N/A"
    
    @staticmethod
    def format_phone(phone):
        """Format phone number"""
        cleaned = re.sub(r'\D', '', phone)
        if len(cleaned) == 10:
            return f"{cleaned[:5]}-{cleaned[5:]}"
        return phone
    
    @staticmethod
    def truncate_text(text, length=50):
        """Truncate text to specified length"""
        if len(text) > length:
            return text[:length-3] + "..."
        return text

class FileHelper:
    """File handling utilities"""
    
    @staticmethod
    def get_file_size_mb(file_path):
        """Get file size in MB"""
        try:
            size_bytes = os.path.getsize(file_path)
            return size_bytes / (1024 * 1024)
        except OSError:
            return 0
    
    @staticmethod
    def is_allowed_file(filename):
        """Check if file extension is allowed"""
        allowed = Config.get('file_upload.allowed_extensions', [])
        ext = os.path.splitext(filename)[1].lower()
        return ext in allowed
    
    @staticmethod
    def get_file_extension(filename):
        """Get file extension without dot"""
        ext = os.path.splitext(filename)[1]
        return ext[1:] if ext else 'unknown'
    
    @staticmethod
    def ensure_directory(path):
        """Ensure directory exists"""
        os.makedirs(path, exist_ok=True)
        return path

class DateHelper:
    """Date and time utilities"""
    
    @staticmethod
    def get_iso_now():
        """Get current datetime in ISO format"""
        return datetime.datetime.now().isoformat()
    
    @staticmethod
    def get_date_range(days=30):
        """Get date range for filtering"""
        end_date = datetime.datetime.now()
        start_date = end_date - datetime.timedelta(days=days)
        return start_date.isoformat(), end_date.isoformat()
    
    @staticmethod
    def is_recent(date_string, days=30):
        """Check if date is within recent days"""
        try:
            date = datetime.datetime.fromisoformat(date_string)
            delta = datetime.datetime.now() - date
            return delta.days <= days
        except (ValueError, TypeError):
            return False

class Statistics:
    """Statistics calculation utilities"""
    
    @staticmethod
    def calculate_average_salary(employees):
        """Calculate average salary from employees list"""
        if not employees:
            return 0
        total = sum(e.get('salary', 0) for e in employees)
        return total / len(employees)
    
    @staticmethod
    def get_department_count(employees):
        """Get count of employees per department"""
        dept_count = {}
        for emp in employees:
            dept = emp.get('department', 'Unknown')
            dept_count[dept] = dept_count.get(dept, 0) + 1
        return dept_count
    
    @staticmethod
    def get_salary_range(employees):
        """Get min and max salary from employees"""
        if not employees:
            return 0, 0
        salaries = [e.get('salary', 0) for e in employees]
        return min(salaries), max(salaries)
    
    @staticmethod
    def get_position_count(employees):
        """Get count of employees per position"""
        pos_count = {}
        for emp in employees:
            pos = emp.get('position', 'Unknown')
            pos_count[pos] = pos_count.get(pos, 0) + 1
        return pos_count

class Logger:
    """Simple logging utility"""
    
    LOG_FILE = os.path.join(os.path.expanduser("~"), "EmployerManagement", "app.log")
    
    @classmethod
    def log(cls, level, message):
        """Log message to file"""
        try:
            os.makedirs(os.path.dirname(cls.LOG_FILE), exist_ok=True)
            timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            log_message = f"[{timestamp}] [{level}] {message}\n"
            with open(cls.LOG_FILE, 'a') as f:
                f.write(log_message)
        except Exception as e:
            print(f"Error writing to log: {e}")
    
    @classmethod
    def info(cls, message):
        """Log info message"""
        cls.log("INFO", message)
    
    @classmethod
    def error(cls, message):
        """Log error message"""
        cls.log("ERROR", message)
    
    @classmethod
    def warning(cls, message):
        """Log warning message"""
        cls.log("WARNING", message)

# Export commonly used items
__all__ = [
    'Config',
    'Validator',
    'Formatter',
    'FileHelper',
    'DateHelper',
    'Statistics',
    'Logger'
]
