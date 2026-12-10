using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Knowledge Wars")]
[assembly: AssemblyProduct("Knowledge Wars")]
[assembly: AssemblyVersion("2.0.0.0")]
[assembly: AssemblyFileVersion("2.0.0.0")]

internal static class Launcher
{
    [STAThread]
    private static int Main()
    {
        try
        {
            string home = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string version = typeof(Launcher).Assembly.GetName().Version.ToString();
            string folder = Path.Combine(home, "Knowledge Wars", "releases", version);
            using (var mutex = new Mutex(false, "Local\\KnowledgeWarsRelease-" + version))
            {
                try { mutex.WaitOne(); }
                catch (AbandonedMutexException) { }
                try { Install(folder); }
                finally { mutex.ReleaseMutex(); }
            }

            using (var app = Process.Start(new ProcessStartInfo
            {
                FileName = Path.Combine(folder, "KnowledgeWarsDesktop.exe"),
                WorkingDirectory = folder,
                UseShellExecute = false,
            }))
            {
                if (app == null) throw new InvalidOperationException("Не удалось открыть окно игры.");
            }
            return 0;
        }
        catch (Exception error)
        {
            MessageBox.Show(error.Message, "Knowledge Wars", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }

    private static void Install(string folder)
    {
        Directory.CreateDirectory(folder);
        string prefix = Path.GetFullPath(folder) + Path.DirectorySeparatorChar;
        string marker = Path.Combine(folder, ".ready");
        if (File.Exists(marker) &&
            File.Exists(Path.Combine(folder, "KnowledgeWarsDesktop.exe")) &&
            File.Exists(Path.Combine(folder, "Microsoft.Web.WebView2.Core.dll")) &&
            File.Exists(Path.Combine(folder, "Microsoft.Web.WebView2.WinForms.dll")) &&
            File.Exists(Path.Combine(folder, "WebView2Loader.dll")) &&
            File.Exists(Path.Combine(folder, "web", "index.html")))
            return;

        using (var stream = typeof(Launcher).Assembly.GetManifestResourceStream("KnowledgeWars.Release"))
        using (var zip = new ZipArchive(stream, ZipArchiveMode.Read))
        {
            foreach (var entry in zip.Entries)
            {
                if (string.IsNullOrEmpty(entry.Name)) continue;
                string path = Path.GetFullPath(Path.Combine(folder, entry.FullName));
                if (!path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                    throw new InvalidDataException("Пакет игры содержит некорректный путь.");
                Directory.CreateDirectory(Path.GetDirectoryName(path));
                using (var input = entry.Open())
                using (var output = File.Create(path))
                    input.CopyTo(output);
            }
        }
        File.WriteAllText(marker, "ready");
    }
}
