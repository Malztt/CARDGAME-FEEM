#!/usr/bin/env python3
"""
Lightweight HTTP server for playing on iPad Gen 2 (iOS 9.3.5) over local Wi-Fi.
Serves .appcache with the exact 'text/cache-manifest' MIME type required by iOS 9
so the game can be saved via 'Add to Home Screen' and played 100% offline.
"""

import http.server
import os
import socket
import socketserver
import sys

PORT = 8080


class IPadCardGameHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map)
    extensions_map.update({
        '.appcache': 'text/cache-manifest',
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
    })

    def end_headers(self):
        if self.path.endswith('.appcache'):
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()


def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return '127.0.0.1'


def main():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    ip = get_lan_ip()

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('0.0.0.0', port), IPadCardGameHandler) as httpd:
        print('==========================================================')
        print('  ไพ่ผสมสิบ (ฉบับคุณยาย) — Server สำหรับ iPad Gen 2 พร้อมแล้ว!')
        print('==========================================================')
        print(f'  เปิดบนเครื่อง Mac : http://localhost:{port}')
        print(f'  เปิดบน iPad 2    : http://{ip}:{port}')
        print('----------------------------------------------------------')
        print('  วิธีเก็บไว้เล่นออฟไลน์บน iPad 2:')
        print('  1. เชื่อม Wi-Fi วงเดียวกับ Mac แล้วเปิดลิงก์ด้านบนใน Safari')
        print('  2. รอโหลดเกมเสร็จ (2-3 วินาที)')
        print('  3. กดปุ่ม Share (กล่องมีลูกศรชี้ขึ้น) -> Add to Home Screen')
        print('  4. เปิดเล่นจากไอคอนหน้าโฮมได้เต็มจอ และเล่นออฟไลน์ได้แม้ปิด Mac!')
        print('==========================================================')
        print('  กด Ctrl+C เพื่อหยุดเซิร์ฟเวอร์')
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\nปิดเซิร์ฟเวอร์เรียบร้อยครับ')


if __name__ == '__main__':
    main()
