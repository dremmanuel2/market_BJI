"""
启动脚本
"""
import subprocess
import sys
import os

def main():
    # 确保在 backend 目录
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(backend_dir)

    print("=" * 50)
    print("汇客智能营销系统 - 后端服务")
    print("=" * 50)

    # 检查依赖
    print("\n检查依赖...")
    result = subprocess.run(
        [sys.executable, "-m", "pip", "list"],
        capture_output=True,
        text=True
    )

    required = ["fastapi", "uvicorn", "peewee", "aiomysql", "pydantic"]
    missing = []
    for pkg in required:
        if pkg.lower() not in result.stdout.lower():
            missing.append(pkg)

    if missing:
        print(f"\n缺少依赖: {', '.join(missing)}")
        print("正在安装依赖...")
        subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])

    # 启动服务
    print("\n启动服务...")
    print("API 文档: http://localhost:8000/docs")
    print("API 路径: http://localhost:8000/api/v1")
    print("健康检查: http://localhost:8000/health")
    print("-" * 50)

    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
    )

if __name__ == "__main__":
    main()
