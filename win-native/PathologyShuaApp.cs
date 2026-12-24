using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;

namespace PathologyShua
{
    static class Program
    {
        private static readonly Dictionary<string, byte[]> Assets = new Dictionary<string, byte[]>(StringComparer.OrdinalIgnoreCase);
        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".js", "application/javascript; charset=utf-8" },
            { ".mjs", "application/javascript; charset=utf-8" },
            { ".css", "text/css; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".svg", "image/svg+xml" },
            { ".png", "image/png" },
            { ".jpg", "image/jpeg" },
            { ".jpeg", "image/jpeg" },
            { ".ico", "image/x-icon" },
            { ".webp", "image/webp" },
            { ".woff2", "font/woff2" },
            { ".mobileconfig", "application/x-apple-aspen-config; charset=utf-8" }
        };

        private static HttpListener _listener;
        private static NotifyIcon _tray;
        private static string _appUrl;
        private static volatile bool _running = true;

        [STAThread]
        static void Main()
        {
            bool createdNew;
            using (var mutex = new Mutex(true, "PathologyShuaSingleInstanceMutex", out createdNew))
            {
                if (!createdNew)
                {
                    // 已在运行，直接唤醒新窗口
                    OpenAppWindow("http://127.0.0.1:41739/");
                    return;
                }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);

                try
                {
                    LoadEmbeddedAssets();
                    int port = StartLocalServer();
                    _appUrl = "http://127.0.0.1:" + port + "/";
                }
                catch (Exception ex)
                {
                    MessageBox.Show("启动本地服务失败：\n" + ex.Message, "奶蛙刷刷乐", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return;
                }

                // 托盘驻留图标（使用软件自带的萌犬图标）
                Icon appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
                var menu = new ContextMenuStrip();
                menu.Items.Add("打开 奶蛙刷刷乐", null, (s, e) => OpenAppWindow(_appUrl));
                menu.Items.Add(new ToolStripSeparator());
                menu.Items.Add("退出", null, (s, e) => Shutdown());

                _tray = new NotifyIcon
                {
                    Icon = appIcon,
                    Text = "奶蛙刷刷乐（离线运行中）",
                    ContextMenuStrip = menu,
                    Visible = true
                };
                _tray.DoubleClick += (s, e) => OpenAppWindow(_appUrl);

                // 启动独立无边框 App 窗口并在窗口关闭后自动退出
                Process uiProc = OpenAppWindow(_appUrl);
                if (uiProc != null)
                {
                    Thread watcher = new Thread(() =>
                    {
                        try
                        {
                            uiProc.WaitForExit();
                        }
                        catch { }
                        // 等待 1.5s 防止 Edge 重定向到已有进程立即返回
                        Thread.Sleep(1500);
                        if (_running && IsDedicatedProfileClosed())
                        {
                            Shutdown();
                        }
                    });
                    watcher.IsBackground = true;
                    watcher.Start();
                }

                Application.Run();
            }
        }

        private static bool IsDedicatedProfileClosed()
        {
            // 若用户手动从托盘打开了窗口，不误退出；仅当独立 Edge profile 进程全部退出时退出
            try
            {
                string profileMarker = GetProfileDir();
                // 简单检测 profile 的 Lockfile 是否仍被 Edge 占用
                string lockFile = Path.Combine(profileMarker, "lockfile");
                if (!File.Exists(lockFile)) return true;
                using (FileStream fs = File.Open(lockFile, FileMode.Open, FileAccess.ReadWrite, FileShare.None))
                {
                    return true;
                }
            }
            catch
            {
                return false;
            }
        }

        private static string GetProfileDir()
        {
            string dir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "PathologyShua",
                "AppProfile"
            );
            Directory.CreateDirectory(dir);
            return dir;
        }

        private static void Shutdown()
        {
            if (!_running) return;
            _running = false;
            try { if (_tray != null) { _tray.Visible = false; _tray.Dispose(); } } catch { }
            try { if (_listener != null) { _listener.Stop(); _listener.Close(); } } catch { }
            Application.Exit();
        }

        private static void LoadEmbeddedAssets()
        {
            Assembly asm = Assembly.GetExecutingAssembly();
            using (Stream stream = asm.GetManifestResourceStream("PathologyShua.dist.zip"))
            {
                if (stream == null) throw new Exception("缺少内嵌资源 PathologyShua.dist.zip");
                using (ZipArchive zip = new ZipArchive(stream, ZipArchiveMode.Read))
                {
                    foreach (ZipArchiveEntry entry in zip.Entries)
                    {
                        if (string.IsNullOrEmpty(entry.Name)) continue;
                        string key = "/" + entry.FullName.Replace('\\', '/').TrimStart('/');
                        using (Stream es = entry.Open())
                        using (MemoryStream ms = new MemoryStream())
                        {
                            es.CopyTo(ms);
                            Assets[key] = ms.ToArray();
                        }
                    }
                }
            }
        }

        private static int StartLocalServer()
        {
            int[] preferredPorts = { 41739, 41740, 41741, 41742, 41743 };
            foreach (int p in preferredPorts)
            {
                try
                {
                    HttpListener listener = new HttpListener();
                    listener.Prefixes.Add("http://127.0.0.1:" + p + "/");
                    listener.Start();
                    _listener = listener;
                    Thread serverThread = new Thread(ServeLoop) { IsBackground = true };
                    serverThread.Start();
                    return p;
                }
                catch { }
            }
            throw new Exception("本地端口 41739-41743 均被占用。");
        }

        private static void ServeLoop()
        {
            while (_running && _listener != null && _listener.IsListening)
            {
                try
                {
                    HttpListenerContext ctx = _listener.GetContext();
                    ThreadPool.QueueUserWorkItem(_ => HandleRequest(ctx));
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private static void HandleRequest(HttpListenerContext ctx)
        {
            try
            {
                string reqPath = Uri.UnescapeDataString(ctx.Request.Url.AbsolutePath);
                if (string.IsNullOrEmpty(reqPath) || reqPath == "/") reqPath = "/index.html";

                byte[] data;
                string servedPath = reqPath;
                if (!Assets.TryGetValue(reqPath, out data))
                {
                    servedPath = "/index.html";
                    Assets.TryGetValue("/index.html", out data);
                }

                if (data == null)
                {
                    ctx.Response.StatusCode = 404;
                    ctx.Response.Close();
                    return;
                }

                string ext = Path.GetExtension(servedPath);
                string mime;
                if (!MimeTypes.TryGetValue(ext, out mime)) mime = "application/octet-stream";

                ctx.Response.ContentType = mime;
                ctx.Response.ContentLength64 = data.Length;
                ctx.Response.AddHeader("Cache-Control", servedPath == "/index.html" ? "no-cache" : "public, max-age=3600");
                ctx.Response.OutputStream.Write(data, 0, data.Length);
                ctx.Response.OutputStream.Close();
            }
            catch { }
        }

        private static string FindChromiumAppBrowser()
        {
            string[] candidates =
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Google\Chrome\Application\chrome.exe")
            };
            foreach (string path in candidates)
            {
                if (!string.IsNullOrEmpty(path) && File.Exists(path)) return path;
            }
            return null;
        }

        private static Process OpenAppWindow(string url)
        {
            string browser = FindChromiumAppBrowser();
            if (browser != null)
            {
                string profileDir = GetProfileDir();
                var psi = new ProcessStartInfo
                {
                    FileName = browser,
                    Arguments = string.Format(
                        "--app=\"{0}\" --user-data-dir=\"{1}\" --window-size=1280,820 --no-first-run --no-default-browser-check",
                        url,
                        profileDir
                    ),
                    UseShellExecute = false
                };
                return Process.Start(psi);
            }

            Process.Start(new ProcessStartInfo { FileName = url, UseShellExecute = true });
            return null;
        }
    }
}
