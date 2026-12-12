"""
Entry point for PyInstaller build.
Electron spawns: backend.exe --port 8000
"""
import sys
import os
import argparse
import logging
from pathlib import Path

# PyInstaller: add bundle dir to path
if getattr(sys, 'frozen', False):
    sys.path.insert(0, sys._MEIPASS)

    # Write logs to AppData so errors are diagnosable
    try:
        if os.name == 'nt':
            log_dir = Path.home() / 'AppData' / 'Local' / 'AutoRepairService'
        else:
            log_dir = Path.home() / '.local' / 'share' / 'AutoRepairService'
        log_dir.mkdir(parents=True, exist_ok=True)
        logging.basicConfig(
            filename=str(log_dir / 'backend.log'),
            level=logging.WARNING,
            format='%(asctime)s %(levelname)s %(name)s — %(message)s',
        )
    except Exception:
        pass


def get_port() -> int:
    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument('--port', type=int, default=8000)
    args, _ = parser.parse_known_args()
    return args.port


if __name__ == '__main__':
    import uvicorn

    port = get_port()

    uvicorn.run(
        'app.main:app',
        host='0.0.0.0',   # มือถือใน LAN ต้องเข้าถึงได้ (สิทธิ์จำกัดโดย app/access.py)
        port=port,
        reload=False,
        log_level='warning',
        access_log=False,
    )
