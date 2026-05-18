"""测试 API 导入"""
import sys
import os

# 添加项目路径
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

try:
    # 尝试导入新创建的 API 模块
    from src.api.acquisition_overview import router
    print("✓ 成功导入 acquisition_overview 模块")
    print(f"✓ Router prefix: {router.prefix}")
    print(f"✓ Router tags: {router.tags}")
    
    # 列出所有路由
    print("\n✓ 注册的路由:")
    for route in router.routes:
        print(f"  - {list(route.methods)[0] if hasattr(route, 'methods') else 'N/A'} {route.path}")
    
    print("\n✓ 测试通过!")
    
except Exception as e:
    print(f"✗ 导入失败：{e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)