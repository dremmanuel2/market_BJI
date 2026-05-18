# -*- coding: utf-8 -*-
"""
抖音私信聊天管理系统启动脚本
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.chat_manager_gui import main

if __name__ == "__main__":
    main()
