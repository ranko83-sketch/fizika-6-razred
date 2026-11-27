using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace FizikaZaNadju
{
    internal static class NativeWin32
    {
        public const int SW_RESTORE = 9;
        public const int SW_SHOW = 5;
        public const int SW_SHOWMAXIMIZED = 3;
        public const uint SWP_SHOWWINDOW = 0x0040;
        public static readonly IntPtr HWND_TOP = IntPtr.Zero;

        public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        public static extern bool SetDllDirectory(string lpPathName);

        [DllImport("user32.dll")]
        public static extern bool SetProcessDPIAware();

        [DllImport("user32.dll")]
        public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

        [DllImport("user32.dll")]
        public static extern bool SetForegroundWindow(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool IsIconic(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool IsWindowVisible(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool SetWindowPos(
            IntPtr hWnd,
            IntPtr hWndInsertAfter,
            int X,
            int Y,
            int cx,
            int cy,
            uint uFlags
        );

        [DllImport("user32.dll")]
        public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

        [DllImport("user32.dll")]
        public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

        [DllImport("user32.dll")]
        public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

        [StructLayout(LayoutKind.Sequential)]
        public struct RECT
        {
            public int Left;
            public int Top;
            public int Right;
            public int Bottom;
        }

        public static IntPtr FindProcessTopWindow(int pid)
        {
            IntPtr found = IntPtr.Zero;
            IntPtr fallback = IntPtr.Zero;
            EnumWindows((hWnd, lParam) =>
            {
                uint wPid;
                GetWindowThreadProcessId(hWnd, out wPid);
                if ((int)wPid != pid) return true;

                var sb = new StringBuilder(256);
                GetWindowText(hWnd, sb, sb.Capacity);
                string title = sb.ToString();

                RECT r;
                bool hasSize = GetWindowRect(hWnd, out r) && (r.Right - r.Left) > 200 && (r.Bottom - r.Top) > 200;

                if (IsWindowVisible(hWnd) && (title.Contains("Физика са Нађом") || hasSize))
                {
                    found = hWnd;
                    return false;
                }
                if (fallback == IntPtr.Zero && title.Contains("Физика са Нађом"))
                {
                    fallback = hWnd;
                }
                return true;
            }, IntPtr.Zero);

            return found != IntPtr.Zero ? found : fallback;
        }
    }

    internal static class Program
    {
        private static string _nativeDir;
        private static string _appDir;
        internal static string DataRoot;
        internal static string LogPath;
        private static Mutex _singleInstanceMutex;

        internal static void Log(string msg)
        {
            try
            {
                if (string.IsNullOrEmpty(LogPath)) return;
                File.AppendAllText(
                    LogPath,
                    DateTime.Now.ToString("HH:mm:ss.fff") + " [PID " + Process.GetCurrentProcess().Id + "] " + msg + Environment.NewLine
                );
            }
            catch { }
        }

        [STAThread]
        private static void Main()
        {
            try { NativeWin32.SetProcessDPIAware(); } catch { }

            _appDir = AppDomain.CurrentDomain.BaseDirectory;
            _nativeDir = Path.Combine(_appDir, "native");
            DataRoot = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "FizikaZaNadju"
            );

            try
            {
                Directory.CreateDirectory(DataRoot);
                LogPath = Path.Combine(DataRoot, "launch.log");
                File.AppendAllText(LogPath, Environment.NewLine + "=== FizikaZaNadju Start (" + DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + ") ===" + Environment.NewLine);
            }
            catch { }

            // Handle single-instance activation OR clean up stale invisible zombie processes
            if (!EnsureSingleInstanceOrRecover())
            {
                return;
            }

            CleanupOldFallbackDataDirs();

            if (Directory.Exists(_nativeDir))
            {
                NativeWin32.SetDllDirectory(_nativeDir);
            }

            AppDomain.CurrentDomain.AssemblyResolve += OnAssemblyResolve;

            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.ThreadException += (s, e) => Log("ThreadException: " + e.Exception);
            AppDomain.CurrentDomain.UnhandledException += (s, e) => Log("UnhandledException: " + e.ExceptionObject);

            try
            {
                Log("Calling RunApp");
                RunApp();
                Log("RunApp returned");
            }
            catch (Exception ex)
            {
                Log("Main fatal: " + ex);
            }
            finally
            {
                try
                {
                    if (_singleInstanceMutex != null)
                    {
                        _singleInstanceMutex.ReleaseMutex();
                        _singleInstanceMutex.Dispose();
                    }
                }
                catch { }
            }
        }

        private static bool EnsureSingleInstanceOrRecover()
        {
            bool createdNew = false;
            try
            {
                _singleInstanceMutex = new Mutex(true, @"Local\FizikaZaNadju_SingleInstance_v2", out createdNew);
            }
            catch (Exception ex)
            {
                Log("Mutex warning: " + ex.Message);
                createdNew = true;
            }

            int myPid = Process.GetCurrentProcess().Id;
            Process[] others = new Process[0];
            try
            {
                others = Process.GetProcessesByName(Process.GetCurrentProcess().ProcessName);
            }
            catch { }

            if (!createdNew)
            {
                Log("Another instance holds the mutex; looking for its visible window...");
                foreach (var p in others)
                {
                    if (p.Id == myPid) continue;
                    try
                    {
                        IntPtr hwnd = NativeWin32.FindProcessTopWindow(p.Id);
                        if (hwnd != IntPtr.Zero && NativeWin32.IsWindowVisible(hwnd))
                        {
                            Log("Found visible existing window for PID " + p.Id + ", bringing to front.");
                            if (NativeWin32.IsIconic(hwnd))
                            {
                                NativeWin32.ShowWindow(hwnd, NativeWin32.SW_RESTORE);
                            }
                            else
                            {
                                NativeWin32.ShowWindow(hwnd, NativeWin32.SW_SHOW);
                            }
                            NativeWin32.SetForegroundWindow(hwnd);
                            return false;
                        }
                    }
                    catch { }
                }

                // Existing instance has no visible window (zombie/hidden) — clean it up and take over
                Log("Existing instance appears invisible/stuck; terminating stale process(es)...");
                KillOtherInstances(others, myPid);
                Thread.Sleep(450);

                try
                {
                    if (_singleInstanceMutex != null) _singleInstanceMutex.Dispose();
                    _singleInstanceMutex = new Mutex(true, @"Local\FizikaZaNadju_SingleInstance_v2", out createdNew);
                }
                catch { }
                return true;
            }

            // Even if we got the mutex, kill any older/unmutexed invisible zombie instances
            foreach (var p in others)
            {
                if (p.Id == myPid) continue;
                try
                {
                    IntPtr hwnd = NativeWin32.FindProcessTopWindow(p.Id);
                    if (hwnd == IntPtr.Zero || !NativeWin32.IsWindowVisible(hwnd))
                    {
                        Log("Cleaning up orphaned invisible instance PID " + p.Id);
                        p.Kill();
                        p.WaitForExit(2000);
                    }
                }
                catch { }
            }

            return true;
        }

        private static void KillOtherInstances(Process[] others, int myPid)
        {
            foreach (var p in others)
            {
                if (p.Id == myPid) continue;
                try
                {
                    Log("Killing stale PID " + p.Id);
                    p.Kill();
                    p.WaitForExit(2500);
                }
                catch (Exception ex)
                {
                    Log("Failed to kill PID " + p.Id + ": " + ex.Message);
                }
            }
        }

        private static void CleanupOldFallbackDataDirs()
        {
            try
            {
                if (!Directory.Exists(DataRoot)) return;
                foreach (var dir in Directory.GetDirectories(DataRoot, "WebView2Data_*"))
                {
                    try { Directory.Delete(dir, true); } catch { }
                }
            }
            catch { }
        }

        private static Assembly OnAssemblyResolve(object sender, ResolveEventArgs args)
        {
            string name = new AssemblyName(args.Name).Name + ".dll";
            string candidate = Path.Combine(_nativeDir, name);
            if (File.Exists(candidate))
            {
                return Assembly.LoadFrom(candidate);
            }
            return null;
        }

        [MethodImpl(MethodImplOptions.NoInlining)]
        private static void RunApp()
        {
            Log("Creating MainForm");
            using (var f = new MainForm(_appDir, _nativeDir))
            {
                Log("Calling Application.Run");
                Application.Run(f);
            }
        }
    }

    internal sealed class MainForm : Form
    {
        private readonly string _appDir;
        private readonly string _nativeDir;
        private readonly WebView2 _webView;
        private bool _isFullscreen = true;
        private Rectangle _windowedBounds = new Rectangle(80, 50, 1280, 820);

        public MainForm(string appDir, string nativeDir)
        {
            _appDir = appDir;
            _nativeDir = nativeDir;
            Text = "Физика са Нађом · 6. разред (Цела књига)";
            BackColor = Color.FromArgb(255, 253, 247);
            ShowInTaskbar = true;
            KeyPreview = true;
            Icon = CreateStarIcon();

            // Start immediately in true native borderless fullscreen
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.Manual;
            Bounds = Screen.PrimaryScreen.Bounds;
            WindowState = FormWindowState.Maximized;

            _webView = new WebView2
            {
                Dock = DockStyle.Fill,
                DefaultBackgroundColor = Color.FromArgb(255, 253, 247)
            };
            Controls.Add(_webView);

            Load += OnFormLoad;
            Shown += (s, e) => ForceVisibleFullscreen();
            KeyDown += OnFormKeyDown;
        }

        private void ForceVisibleFullscreen()
        {
            try
            {
                if (_isFullscreen)
                {
                    Rectangle r = Screen.FromControl(this).Bounds;
                    FormBorderStyle = FormBorderStyle.None;
                    Bounds = r;
                    WindowState = FormWindowState.Maximized;
                    // Calling ShowWindow explicitly guarantees visibility even if parent process had SW_HIDE
                    NativeWin32.ShowWindow(Handle, NativeWin32.SW_SHOWMAXIMIZED);
                    NativeWin32.SetWindowPos(
                        Handle,
                        NativeWin32.HWND_TOP,
                        r.Left,
                        r.Top,
                        r.Width,
                        r.Height,
                        NativeWin32.SWP_SHOWWINDOW
                    );
                }
                else
                {
                    NativeWin32.ShowWindow(Handle, NativeWin32.SW_SHOW);
                }

                bool wasTop = TopMost;
                TopMost = true;
                Activate();
                BringToFront();
                NativeWin32.SetForegroundWindow(Handle);
                TopMost = wasTop;

                Program.Log(
                    "ForceVisibleFullscreen: visible=" + NativeWin32.IsWindowVisible(Handle) +
                    " bounds=" + Bounds.Left + "," + Bounds.Top + "," + Bounds.Width + "x" + Bounds.Height
                );
            }
            catch (Exception ex)
            {
                Program.Log("ForceVisibleFullscreen warning: " + ex.Message);
            }
        }

        private async void OnFormLoad(object sender, EventArgs e)
        {
            // Schedule a post-Load show call to override any parent STARTUPINFO SW_HIDE flag
            BeginInvoke((Action)(() => ForceVisibleFullscreen()));

            try
            {
                Program.Log("OnFormLoad: setting loader folder " + _nativeDir);
                CoreWebView2Environment.SetLoaderDllFolderPath(_nativeDir);

                string primaryDataDir = Path.Combine(Program.DataRoot, "WebView2Data");
                CoreWebView2Environment env = await InitializeWebViewWithRetryAsync(primaryDataDir);
                Program.Log("WebView2 initialized cleanly: " + env.BrowserVersionString);

                var core = _webView.CoreWebView2;
                core.Settings.AreDefaultContextMenusEnabled = false;
                core.Settings.IsStatusBarEnabled = false;
                core.Settings.AreDevToolsEnabled = false;
                core.Settings.IsZoomControlEnabled = true;

                // Serve local project folder directly on virtual HTTPS host (full MP4 streaming, zero Node needed!)
                core.SetVirtualHostNameToFolderMapping(
                    "nadja.fizika",
                    _appDir,
                    CoreWebView2HostResourceAccessKind.Allow
                );

                core.WebMessageReceived += OnWebMessageReceived;
                core.NavigationCompleted += (s2, e2) =>
                {
                    Program.Log("NavigationCompleted: success=" + e2.IsSuccess + " status=" + e2.WebErrorStatus);
                    if (e2.IsSuccess && !NativeWin32.IsWindowVisible(Handle))
                    {
                        ForceVisibleFullscreen();
                    }
                };

                // Forward F11 / Escape from inside WebView to native window toggle
                await core.AddScriptToExecuteOnDocumentCreatedAsync(@"
                    window.addEventListener('keydown', function(ev) {
                        if (ev.key === 'F11') {
                            ev.preventDefault();
                            window.chrome.webview.postMessage('toggle-fullscreen');
                        } else if (ev.key === 'Escape') {
                            window.chrome.webview.postMessage('exit-fullscreen');
                        }
                    });
                ");

                core.Navigate("https://nadja.fizika/index.html?v=6");
            }
            catch (Exception ex)
            {
                Program.Log("OnFormLoad error: " + ex);
                MessageBox.Show(
                    "Није могуће покренути WebView2 прозор:\n" + ex.Message,
                    "Физика са Нађом",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                Close();
            }
        }

        private async Task<CoreWebView2Environment> InitializeWebViewWithRetryAsync(string primaryDataDir)
        {
            var opts = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");

            // Attempt 1 & 2: primary persistent profile (preserves Nadja's localStorage progress)
            for (int attempt = 1; attempt <= 2; attempt++)
            {
                bool busy = false;
                try
                {
                    Directory.CreateDirectory(primaryDataDir);
                    var env = await CoreWebView2Environment.CreateAsync(null, primaryDataDir, opts);
                    await _webView.EnsureCoreWebView2Async(env);
                    return env;
                }
                catch (COMException cex)
                {
                    if ((uint)cex.ErrorCode != 0x800700AA)
                    {
                        throw;
                    }
                    busy = true;
                    Program.Log("WebView2 busy (0x800700AA) on attempt " + attempt + ", waiting...");
                }

                if (busy && attempt == 1)
                {
                    await Task.Delay(700);
                }
            }

            // Fallback: isolated PID folder so the app NEVER refuses to open
            string fallbackDir = Path.Combine(
                Program.DataRoot,
                "WebView2Data_" + Process.GetCurrentProcess().Id
            );
            Program.Log("Using fallback WebView2 data directory: " + fallbackDir);
            Directory.CreateDirectory(fallbackDir);
            var fbEnv = await CoreWebView2Environment.CreateAsync(null, fallbackDir, opts);
            await _webView.EnsureCoreWebView2Async(fbEnv);
            return fbEnv;
        }

        private void OnWebMessageReceived(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            try
            {
                string msg = e.TryGetWebMessageAsString();
                if (msg == "toggle-fullscreen")
                {
                    SetFullscreen(!_isFullscreen);
                }
                else if (msg == "exit-fullscreen" && _isFullscreen)
                {
                    SetFullscreen(false);
                }
                else if (msg == "close-app")
                {
                    Close();
                }
            }
            catch { }
        }

        private void OnFormKeyDown(object sender, KeyEventArgs e)
        {
            if (e.KeyCode == Keys.F11)
            {
                e.Handled = true;
                SetFullscreen(!_isFullscreen);
            }
            else if (e.KeyCode == Keys.Escape && _isFullscreen)
            {
                e.Handled = true;
                SetFullscreen(false);
            }
        }

        private void SetFullscreen(bool fullscreen)
        {
            if (_isFullscreen == fullscreen) return;
            _isFullscreen = fullscreen;

            if (fullscreen)
            {
                if (WindowState == FormWindowState.Normal)
                {
                    _windowedBounds = Bounds;
                }
                ForceVisibleFullscreen();
            }
            else
            {
                WindowState = FormWindowState.Normal;
                FormBorderStyle = FormBorderStyle.Sizable;
                Bounds = _windowedBounds;
                CenterToScreen();
            }
        }

        private static Icon CreateStarIcon()
        {
            try
            {
                using (var bmp = new Bitmap(64, 64))
                using (var g = Graphics.FromImage(bmp))
                {
                    g.SmoothingMode = SmoothingMode.AntiAlias;
                    using (var bg = new LinearGradientBrush(new Rectangle(0, 0, 64, 64), Color.FromArgb(255, 209, 59), Color.FromArgb(255, 138, 31), 45f))
                    {
                        g.FillEllipse(bg, 2, 2, 60, 60);
                    }
                    PointF[] star = new PointF[10];
                    for (int i = 0; i < 10; i++)
                    {
                        double angle = -Math.PI / 2 + i * Math.PI / 5;
                        float r = (i % 2 == 0) ? 22f : 10f;
                        star[i] = new PointF(32f + (float)Math.Cos(angle) * r, 33f + (float)Math.Sin(angle) * r);
                    }
                    g.FillPolygon(Brushes.White, star);
                    return Icon.FromHandle(bmp.GetHicon());
                }
            }
            catch
            {
                return SystemIcons.Application;
            }
        }
    }
}
