import UIKit
import WebKit

/// Hosts the bundled single-file game (Web/index.html) in a full-screen WKWebView.
/// Everything is offline: no network requests are made.
final class GameViewController: UIViewController, WKNavigationDelegate {
    private var webView: WKWebView!

    /// Saves live in Application Support so they survive app updates and iOS clearing web storage.
    private let saveURL: URL = {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("cornerlight_save.json")
    }()

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default()

        let content = WKUserContentController()
        // Hand the last native save to the page before any game script runs.
        let saved = (try? String(contentsOf: saveURL, encoding: .utf8)) ?? ""
        let literal = Self.jsStringLiteral(saved)
        content.addUserScript(WKUserScript(source: "window.__CL_NATIVE_SAVE__ = \(literal);",
                                           injectionTime: .atDocumentStart, forMainFrameOnly: true))
        content.add(SaveHandler(saveURL: saveURL), name: "cornerlightSave")
        config.userContentController = content

        webView = WKWebView(frame: .zero, configuration: config)
        webView.isOpaque = false
        webView.backgroundColor = .black
        webView.scrollView.backgroundColor = .black
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.pinchGestureRecognizer?.isEnabled = false
        webView.isMultipleTouchEnabled = true
        webView.allowsBackForwardNavigationGestures = false
        webView.allowsLinkPreview = false
        webView.navigationDelegate = self
        if #available(iOS 16.4, *) { webView.isInspectable = false }
        view = webView
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web") {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(pauseGame), name: UIApplication.willResignActiveNotification, object: nil)
        nc.addObserver(self, selector: #selector(resumeGame), name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    @objc private func pauseGame() { webView.evaluateJavaScript("window.CL && CL.pause()", completionHandler: nil) }
    @objc private func resumeGame() { webView.evaluateJavaScript("window.CL && CL.resume()", completionHandler: nil) }

    // Never leave the bundled game.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(navigationAction.request.url?.isFileURL == true ? .allow : .cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }
    override var preferredInterfaceOrientationForPresentation: UIInterfaceOrientation { .landscapeRight }
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    private static func jsStringLiteral(_ s: String) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: [s]),
              let json = String(data: data, encoding: .utf8) else { return "\"\"" }
        return String(json.dropFirst().dropLast())
    }
}

/// Receives save strings from the page and writes them atomically. Kept separate so the
/// content controller does not retain the view controller.
final class SaveHandler: NSObject, WKScriptMessageHandler {
    let saveURL: URL
    init(saveURL: URL) { self.saveURL = saveURL }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let s = message.body as? String, s.count < 4_000_000 else { return }
        try? s.write(to: saveURL, atomically: true, encoding: .utf8)
    }
}
