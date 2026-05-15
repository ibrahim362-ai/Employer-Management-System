#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Setup script for Employer Management System
Installs dependencies and initializes the application
"""

import subprocess
import sys
import os

def install_requirements():
    """Install required packages from requirements.txt"""
    print("Installing dependencies...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✓ Dependencies installed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"✗ Error installing dependencies: {e}")
        return False

def initialize_sample_data():
    """Initialize sample data in the database"""
    print("\nInitializing sample data...")
    try:
        from sample_data import add_sample_data
        add_sample_data()
        return True
    except Exception as e:
        print(f"✗ Error initializing sample data: {e}")
        return False

def main():
    print("=" * 60)
    print("Employer Management System - Setup")
    print("=" * 60)
    
    # Install requirements
    if not install_requirements():
        print("\nSetup failed. Please install dependencies manually.")
        return False
    
    # Initialize sample data
    if not initialize_sample_data():
        print("\nWarning: Could not initialize sample data.")
    
    print("\n" + "=" * 60)
    print("✓ Setup completed successfully!")
    print("=" * 60)
    print("\nTo run the application, execute:")
    print("  python main.py")
    print("\nDefault login credentials:")
    print("  Username: admin")
    print("  Password: admin123")
    
    return True

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1)
