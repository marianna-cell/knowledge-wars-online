using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Knowledge Wars")]
[assembly: AssemblyProduct("Knowledge Wars")]
[assembly: AssemblyVersion("2.0.0.0")]
[assembly: AssemblyFileVersion("2.0.0.0")]

internal sealed class DesktopApp : Form
{
    private const string VirtualHost = "knowledge-wars.example";
    private readonly WebView2 view = new WebView2 { Dock = DockStyle.Fill };
    private readonly Label status = new Label
    {
        Dock = DockStyle.Fill,
        TextAlign = ContentAlignment.MiddleCenter,
        Text = "Загружаем Knowledge Wars…",
        ForeColor = Color.White,
        BackColor = Color.FromArgb(5, 7, 15),
    };

    [STAThread]
    private static void Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try { Application.Run(new DesktopApp()); }
        catch (Exception error)
        {
            MessageBox.Show(error.Message, "Knowledge Wars", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private DesktopApp()
    {
        Text = "Knowledge Wars";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(420, 470);
        Size = new Size(1040, 780);
        BackColor = status.BackColor;
        view.DefaultBackgroundColor = BackColor;
        Controls.Add(view);
        Controls.Add(status);
        status.BringToFront();
        Shown += StartGame;
    }

    private async void StartGame(object sender, EventArgs args)
    {
        try
        {
            string home = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string profile = Path.Combine(home, "Knowledge Wars", "WebView2 Profile");
            string content = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "web");
            if (!File.Exists(Path.Combine(content, "landing.html")))
                throw new FileNotFoundException("Не найдены файлы игры. Скачай Windows-сборку заново.");

            var environment = await CoreWebView2Environment.CreateAsync(null, profile);
            await view.EnsureCoreWebView2Async(environment);
            if (IsDisposed) return;

            var browser = view.CoreWebView2;
            browser.SetVirtualHostNameToFolderMapping(VirtualHost, content, CoreWebView2HostResourceAccessKind.Deny);
            browser.Settings.AreDefaultContextMenusEnabled = false;
            browser.Settings.AreDevToolsEnabled = false;
            browser.Settings.IsStatusBarEnabled = false;
            browser.NewWindowRequested += (source, request) => request.Handled = true;
            browser.NavigationStarting += (source, request) =>
            {
                Uri uri;
                request.Cancel = !Uri.TryCreate(request.Uri, UriKind.Absolute, out uri)
                    || uri.Scheme != Uri.UriSchemeHttps || uri.Host != VirtualHost;
            };
            browser.NavigationCompleted += (source, completed) =>
            {
                if (completed.IsSuccess) status.Visible = false;
                else ShowStatus("Не удалось открыть файлы игры (" + completed.WebErrorStatus + ").");
            };
            browser.Navigate("https://" + VirtualHost + "/landing.html");
        }
        catch (WebView2RuntimeNotFoundException)
        {
            ShowStatus("Для запуска игры нужен Microsoft Edge WebView2 Runtime.");
        }
        catch (Exception error)
        {
            ShowStatus("Не удалось запустить Knowledge Wars.\n\n" + error.Message);
        }
    }

    private void ShowStatus(string message)
    {
        if (IsDisposed) return;
        status.Text = message;
        status.Visible = true;
        status.BringToFront();
    }
}
