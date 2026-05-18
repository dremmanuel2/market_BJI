# -*- coding: utf-8 -*-
"""
抖音私信聊天管理界面
功能：
1. 查看所有聊天对话列表
2. 切换不同用户的聊天
3. 查看历史消息记录
4. 发送新消息
"""

import tkinter as tk
from tkinter import ttk, messagebox, scrolledtext
import sys
import os
import json
import yaml
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from douyin_auto.mq_utils import RabbitMQManager
from douyin_auto.simple_message_db import SyncSimpleMessageDatabase
from douyin_auto.mq_config import RATE_LIMIT_CONFIG
import logging


def load_config():
    """加载配置文件"""
    config_path = os.path.join(os.path.dirname(__file__), "..", "config.yaml")
    try:
        if os.path.exists(config_path):
            with open(config_path, "r", encoding="utf-8") as f:
                return yaml.safe_load(f)
    except Exception as e:
        logger.warning("加载配置文件失败：%s" % e)
    return {}


def load_user_config():
    """加载用户配置文件"""
    config = load_config()
    user_cfg = config.get("user", {})
    return {
        "user_id": user_cfg.get("user_id", "user-001"),
        "company_id": user_cfg.get("company_id", "company-001"),
        "user_name": user_cfg.get("user_name", "默认用户"),
        "company_name": user_cfg.get("company_name", "默认企业"),
    }


def setup_logger():
    """配置日志记录器"""
    config = load_config()
    log_cfg = config.get("log", {})
    log_dir = log_cfg.get("log_dir", "logs")
    if not os.path.exists(log_dir):
        os.makedirs(log_dir)

    today = datetime.now().strftime("%Y%m%d")
    log_file = os.path.join(log_dir, "chat_manager_%s.log" % today)

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
        handlers=[
            logging.FileHandler(log_file, encoding="utf-8"),
            logging.StreamHandler(),
        ],
    )
    return logging.getLogger("ChatManager")


logger = setup_logger()


class ChatManagerGUI:
    """聊天管理图形界面"""

    def __init__(self, root):
        """
        初始化图形界面

        Args:
            root: Tkinter 根窗口
        """
        self.root = root
        self.root.title("抖音私信聊天管理系统")
        self.root.geometry("1000x700")
        self.root.minsize(800, 600)

        self.db = None
        self.mq_manager = None

        user_config = load_user_config()
        self.current_user_id = user_config.get("user_id", "user-001")
        self.current_company_id = user_config.get("company_id", "company-001")
        self.current_user_name = user_config.get("user_name", "默认用户")
        self.current_company_name = user_config.get("company_name", "默认企业")

        self.db_class = SyncSimpleMessageDatabase
        self.current_conversation = None
        self.current_contact_id = None
        self.conversations_data = []
        self.messages_data = []

        self._init_services()
        self._create_widgets()
        self._load_conversations()

    def _init_services(self):
        """初始化服务连接"""
        try:
            self.db = self.db_class()
            if not self.db.connect():
                logger.error("数据库连接失败")
                messagebox.showwarning("警告", "数据库连接失败，将使用离线模式")
                self.db = None
            else:
                logger.info("数据库连接成功")

            self.mq_manager = RabbitMQManager()
            if not self.mq_manager.connect():
                logger.error("RabbitMQ 连接失败")
                messagebox.showwarning("警告", "RabbitMQ 连接失败，无法发送消息")
                self.mq_manager = None
            else:
                if not self.mq_manager.initialize_queues():
                    logger.error("RabbitMQ 队列初始化失败")
                    self.mq_manager = None
                else:
                    logger.info("RabbitMQ 初始化成功")
        except Exception as e:
            logger.error("服务初始化异常：%s" % e)
            messagebox.showerror("错误", "服务初始化失败：%s" % str(e))

    def _create_widgets(self):
        """创建界面组件"""
        main_frame = ttk.Frame(self.root, padding="10")
        main_frame.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))

        self.root.columnconfigure(0, weight=1)
        self.root.rowconfigure(0, weight=1)
        main_frame.columnconfigure(1, weight=1)
        main_frame.rowconfigure(0, weight=1)

        self._create_sidebar(main_frame)
        self._create_chat_area(main_frame)

    def _create_sidebar(self, parent):
        """创建左侧边栏"""
        sidebar = ttk.LabelFrame(parent, text="消息列表", padding="10")
        sidebar.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S), padx=(0, 5))
        parent.columnconfigure(0, weight=0)
        parent.rowconfigure(0, weight=1)

        sidebar.columnconfigure(0, weight=1)
        sidebar.rowconfigure(2, weight=1)

        ttk.Label(sidebar, text="企业 ID: %s" % self.current_company_id).grid(
            row=0, column=0, sticky=tk.W, pady=(0, 5)
        )

        search_frame = ttk.Frame(sidebar)
        search_frame.grid(row=1, column=0, sticky=(tk.W, tk.E), pady=(0, 10))
        search_frame.columnconfigure(0, weight=1)

        self.search_var = tk.StringVar()
        self.search_entry = ttk.Entry(search_frame, textvariable=self.search_var, width=20)
        self.search_entry.grid(row=0, column=0, sticky=(tk.W, tk.E), padx=(0, 5))
        self.search_entry.bind("<Return>", lambda e: self._search_contacts())

        ttk.Button(search_frame, text="搜索", command=self._search_contacts, width=8).grid(
            row=0, column=1
        )

        self.conversation_listbox = tk.Listbox(
            sidebar,
            font=("Arial", 11),
            selectbackground="lightblue",
            selectforeground="black",
        )
        self.conversation_listbox.grid(
            row=2, column=0, sticky=(tk.W, tk.E, tk.N, tk.S), pady=(0, 10)
        )
        self.conversation_listbox.bind("<<ListboxSelect>>", self._on_conversation_select)

        scrollbar = ttk.Scrollbar(sidebar, orient=tk.VERTICAL, command=self.conversation_listbox.yview)
        scrollbar.grid(row=2, column=1, sticky=(tk.N, tk.S), pady=(0, 10))
        self.conversation_listbox.configure(yscrollcommand=scrollbar.set)

        button_frame = ttk.Frame(sidebar)
        button_frame.grid(row=3, column=0, columnspan=2, sticky=(tk.W, tk.E))

        ttk.Button(button_frame, text="刷新列表", command=self._load_conversations, width=12).pack(
            side=tk.LEFT, padx=(0, 5)
        )
        ttk.Button(button_frame, text="新建消息", command=self._new_message, width=12).pack(
            side=tk.LEFT
        )

    def _create_chat_area(self, parent):
        """创建右侧聊天区域"""
        chat_frame = ttk.LabelFrame(parent, text="聊天窗口", padding="10")
        chat_frame.grid(row=0, column=1, sticky=(tk.W, tk.E, tk.N, tk.S))
        parent.columnconfigure(1, weight=1)
        parent.rowconfigure(0, weight=1)

        chat_frame.columnconfigure(0, weight=1)
        chat_frame.rowconfigure(1, weight=1)

        info_frame = ttk.Frame(chat_frame)
        info_frame.grid(row=0, column=0, sticky=(tk.W, tk.E), pady=(0, 10))
        info_frame.columnconfigure(0, weight=1)

        self.contact_name_label = ttk.Label(info_frame, text="未选择会话", font=("Arial", 14, "bold"))
        self.contact_name_label.grid(row=0, column=0, sticky=tk.W)

        self.contact_status_label = ttk.Label(info_frame, text="", font=("Arial", 9))
        self.contact_status_label.grid(row=0, column=1, sticky=tk.W, padx=(10, 0))

        self.chat_text = scrolledtext.ScrolledText(
            chat_frame,
            wrap=tk.WORD,
            font=("Arial", 11),
            state=tk.DISABLED,
            bg="#f0f0f0",
        )
        self.chat_text.grid(row=1, column=0, sticky=(tk.W, tk.E, tk.N, tk.S), pady=(0, 10))

        self.chat_text.tag_configure("self", justify="right", foreground="blue", lmargin1=100, lmargin2=100)
        self.chat_text.tag_configure("other", justify="left", foreground="green", lmargin1=10, lmargin2=10)
        self.chat_text.tag_configure("time", justify="center", foreground="gray", font=("Arial", 9))

        input_frame = ttk.Frame(chat_frame)
        input_frame.grid(row=2, column=0, sticky=(tk.W, tk.E))
        input_frame.columnconfigure(0, weight=1)

        self.message_input = scrolledtext.ScrolledText(input_frame, height=4, font=("Arial", 11))
        self.message_input.grid(row=0, column=0, sticky=(tk.W, tk.E), padx=(0, 5))

        send_button = ttk.Button(input_frame, text="发送 (Enter)", command=self._send_message, width=15)
        send_button.grid(row=0, column=1)
        self.message_input.bind("<Return>", lambda e: self._send_message())
        self.message_input.bind("<Shift-Return>", lambda e: True)

        status_frame = ttk.Frame(chat_frame)
        status_frame.grid(row=3, column=0, sticky=(tk.W, tk.E), pady=(5, 0))

        self.status_label = ttk.Label(status_frame, text="状态：就绪", foreground="green")
        self.status_label.grid(row=0, column=0, sticky=tk.W)

    def _load_conversations(self):
        """加载会话列表"""
        self.conversation_listbox.delete(0, tk.END)
        self.conversations_data = []

        if not self.db:
            self.status_label.config(text="状态：离线模式", foreground="orange")
            return

        try:
            conversations = self.db.get_conversations(
                user_id=self.current_user_id,
                company_id=self.current_company_id,
                limit=50,
            )

            if conversations:
                for conv in conversations:
                    nickname = conv.get("contact_nickname") or "未知用户"
                    last_message = conv.get("lastMessageContent", "") or ""
                    if last_message and len(last_message) > 20:
                        last_message = last_message[:20] + "..."

                    display_text = "%s\n%s" % (nickname, last_message)
                    self.conversation_listbox.insert(tk.END, display_text)

                    self.conversations_data.append({
                        "id": conv.get("id"),
                        "contact_id": conv.get("contactId"),
                        "nickname": nickname,
                        "dy_open_id": conv.get("contact_dy_open_id"),
                        "last_message": last_message,
                    })

                self.status_label.config(text="状态：已加载 %d 个会话" % len(conversations), foreground="green")
                logger.info("加载会话列表成功：%d 个" % len(conversations))
            else:
                self.status_label.config(text="状态：没有会话数据", foreground="orange")
                logger.info("没有会话数据")

        except Exception as e:
            logger.error("加载会话列表失败：%s" % e)
            self.status_label.config(text="状态：加载失败", foreground="red")
            messagebox.showerror("错误", "加载会话列表失败：%s" % str(e))

    def _on_conversation_select(self, event):
        """选择会话时触发"""
        selection = self.conversation_listbox.curselection()
        if not selection:
            return

        index = selection[0]
        if index < 0 or index >= len(self.conversations_data):
            return

        conversation = self.conversations_data[index]
        self.current_conversation = conversation["id"]
        self.current_contact_id = conversation["contact_id"]

        self.contact_name_label.config(text=conversation["nickname"])
        self.contact_status_label.config(text="抖音 ID: %s" % conversation["dy_open_id"])

        self._load_messages()

    def _load_messages(self):
        """加载当前会话的消息"""
        self.chat_text.config(state=tk.NORMAL)
        self.chat_text.delete("1.0", tk.END)

        if not self.db or not self.current_contact_id:
            self.chat_text.insert(tk.END, "暂无消息记录\n", "time")
            self.chat_text.config(state=tk.DISABLED)
            return

        try:
            messages = self.db.get_messages_by_contact(
                contact_id=self.current_contact_id,
                limit=100,
            )

            if messages:
                for msg in messages:
                    created_at = msg.get("createdAt")
                    if hasattr(created_at, "strftime"):
                        timestamp = created_at.strftime("%Y-%m-%d %H:%M:%S")
                    else:
                        timestamp = str(created_at) if created_at else ""
                    self.chat_text.insert(tk.END, "\n[%s]\n" % timestamp, "time")

                    direction = msg.get("direction", "")
                    content = msg.get("content", "")
                    if direction == "SEND":
                        self.chat_text.insert(tk.END, "[我] %s\n" % content, "self")
                    else:
                        self.chat_text.insert(tk.END, "[对方] %s\n" % content, "other")

                self.chat_text.see(tk.END)
                self.status_label.config(text="状态：已加载 %d 条消息" % len(messages), foreground="green")
                logger.info("加载消息成功：%d 条" % len(messages))
            else:
                self.chat_text.insert(tk.END, "暂无消息记录\n", "time")
                self.status_label.config(text="状态：没有消息", foreground="orange")

        except Exception as e:
            logger.error("加载消息失败：%s" % e)
            self.chat_text.insert(tk.END, "\n加载消息失败：%s\n" % str(e), "time")
            self.status_label.config(text="状态：加载失败", foreground="red")

        self.chat_text.config(state=tk.DISABLED)

    def _send_message(self):
        """发送消息"""
        content = self.message_input.get("1.0", tk.END).strip()
        if not content:
            messagebox.showwarning("警告", "消息内容不能为空")
            return

        if not self.current_contact_id:
            messagebox.showwarning("警告", "请先选择一个会话")
            return

        conversation = None
        for conv in self.conversations_data:
            if conv["id"] == self.current_conversation:
                conversation = conv
                break

        if not conversation:
            messagebox.showwarning("警告", "会话信息无效")
            return

        if not self.mq_manager:
            messagebox.showerror("错误", "RabbitMQ 未连接，无法发送消息")
            return

        try:
            success = self.mq_manager.publish_message(
                user_id=self.current_user_id,
                company_id=self.current_company_id,
                dy_open_id=conversation["dy_open_id"],
                content=content,
                direction="SEND",
            )

            if success:
                self._add_message_to_chat(content, is_self=True)
                self.message_input.delete("1.0", tk.END)
                self.status_label.config(text="状态：消息已发送", foreground="green")
                logger.info("消息发送成功：%s" % conversation["dy_open_id"])
                messagebox.showinfo("成功", "消息已发送到队列")
            else:
                self.status_label.config(text="状态：发送失败", foreground="red")
                logger.error("消息发送失败")
                messagebox.showerror("错误", "消息发送失败，请重试")

        except Exception as e:
            logger.error("发送消息异常：%s" % e)
            self.status_label.config(text="状态：发送异常", foreground="red")
            messagebox.showerror("错误", "发送失败：%s" % str(e))

    def _add_message_to_chat(self, content, is_self=True):
        """在聊天窗口添加消息"""
        self.chat_text.config(state=tk.NORMAL)

        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.chat_text.insert(tk.END, "\n[%s]\n" % timestamp, "time")

        if is_self:
            self.chat_text.insert(tk.END, "[我] %s\n" % content, "self")
        else:
            self.chat_text.insert(tk.END, "[对方] %s\n" % content, "other")

        self.chat_text.see(tk.END)
        self.chat_text.config(state=tk.DISABLED)

    def _search_contacts(self):
        """搜索联系人"""
        keyword = self.search_var.get().strip()
        if not keyword:
            self._load_conversations()
            return

        if not self.db:
            messagebox.showwarning("警告", "数据库未连接，无法搜索")
            return

        try:
            contacts = self.db.search_contacts(
                keyword=keyword,
                company_id=self.current_company_id,
                limit=20,
            )

            self.conversation_listbox.delete(0, tk.END)
            self.conversations_data = []

            if contacts:
                for contact in contacts:
                    display_text = "%s\n%s" % (contact.get("dyNickname"), contact.get("dyOpenId"))
                    self.conversation_listbox.insert(tk.END, display_text)

                    self.conversations_data.append({
                        "id": None,
                        "contact_id": contact.get("id"),
                        "nickname": contact.get("dyNickname"),
                        "dy_open_id": contact.get("dyOpenId"),
                    })

                self.status_label.config(text="状态：找到 %d 个联系人" % len(contacts), foreground="green")
            else:
                self.status_label.config(text="状态：未找到联系人", foreground="orange")

        except Exception as e:
            logger.error("搜索联系人失败：%s" % e)
            messagebox.showerror("错误", "搜索失败：%s" % str(e))

    def _new_message(self):
        """新建消息对话框"""
        dialog = tk.Toplevel(self.root)
        dialog.title("新建消息")
        dialog.geometry("400x300")
        dialog.transient(self.root)
        dialog.grab_set()

        ttk.Label(dialog, text="抖音 ID:").grid(row=0, column=0, sticky=tk.W, pady=5, padx=5)
        dy_open_id_var = tk.StringVar()
        dy_open_id_entry = ttk.Entry(dialog, textvariable=dy_open_id_var, width=30)
        dy_open_id_entry.grid(row=0, column=1, pady=5, padx=5)

        ttk.Label(dialog, text="消息内容:").grid(row=1, column=0, sticky=tk.W, pady=5, padx=5)
        message_text = tk.Text(dialog, width=30, height=8)
        message_text.grid(row=1, column=1, pady=5, padx=5)

        def send():
            dy_open_id = dy_open_id_var.get().strip()
            content = message_text.get("1.0", tk.END).strip()

            if not dy_open_id:
                messagebox.showwarning("警告", "请输入抖音 ID")
                return

            if not content:
                messagebox.showwarning("警告", "请输入消息内容")
                return

            if not self.mq_manager:
                messagebox.showerror("错误", "RabbitMQ 未连接")
                return

            try:
                success = self.mq_manager.publish_message(
                    user_id=self.current_user_id,
                    company_id=self.current_company_id,
                    dy_open_id=dy_open_id,
                    content=content,
                    direction="SEND",
                )

                if success:
                    messagebox.showinfo("成功", "消息已发送到队列")
                    dialog.destroy()
                else:
                    messagebox.showerror("错误", "发送失败")
            except Exception as e:
                messagebox.showerror("错误", "发送失败：%s" % str(e))

        ttk.Button(dialog, text="发送", command=send).grid(row=2, column=0, pady=10, padx=5)
        ttk.Button(dialog, text="取消", command=dialog.destroy).grid(row=2, column=1, pady=10, padx=5)

    def _cleanup(self):
        """清理资源"""
        try:
            if self.db:
                self.db.disconnect()
            if self.mq_manager:
                self.mq_manager.disconnect()
            logger.info("资源已清理")
        except Exception as e:
            logger.error("清理资源异常：%s" % e)


def main():
    """主函数"""
    logger.info("=" * 60)
    logger.info("启动抖音私信聊天管理系统")
    logger.info("=" * 60)

    root = tk.Tk()

    try:
        app = ChatManagerGUI(root)
        root.protocol("WM_DELETE_WINDOW", lambda: (app._cleanup(), root.destroy()))
        root.mainloop()
    except Exception as e:
        logger.error("程序异常：%s" % e)
        messagebox.showerror("错误", "程序异常：%s" % str(e))
    finally:
        logger.info("程序退出")


if __name__ == "__main__":
    main()
