@echo off
chcp 65001 >nul
echo 启动抖音私信聊天管理系统...

cd /d %~dp0
D:\anaconda3\envs\eav\python.exe run_chat_manager.py

pause
