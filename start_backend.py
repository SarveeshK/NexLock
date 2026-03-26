#!/usr/bin/env python3
"""
NexLock - Backend startup script
"""
import subprocess
import sys
import os

if __name__ == '__main__':
    # Use the virtual environment python
    venv_python = os.path.join('.venv', 'Scripts', 'python.exe')
    if os.path.exists(venv_python):
        subprocess.run([venv_python, 'backend/app.py'], check=True)
    else:
        subprocess.run([sys.executable, 'backend/app.py'], check=True)
