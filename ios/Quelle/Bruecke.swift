import UIKit
import WebKit
import UserNotifications

/// Seite und iPhone reden hier miteinander: Erinnerungen, Links nach draußen, Mikrofon, Neustart nach einem Absturz.
final class Bruecke: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, UNUserNotificationCenterDelegate {
    private weak var web: WKWebView?
    private var ohneNetz = false

    func verbinde(_ w: WKWebView) {
        web = w
        UNUserNotificationCenter.current().delegate = self
        NotificationCenter.default.addObserver(self, selector: #selector(gerufen), name: Ziel.neu, object: nil)
        lade(Ziel.nimm() ?? "")
    }

    private func lade(_ ziel: String) {
        var t = URLComponents(url: Fenster.start, resolvingAgainstBaseURL: false)!
        t.fragment = ziel.isEmpty ? nil : ziel
        web?.load(URLRequest(url: t.url!, timeoutInterval: 20))
    }

    @objc private func gerufen() {
        guard let z = Ziel.nimm(), let w = web else { return }
        // Läuft die Seite schon, geht es ohne Neuladen dorthin
        w.callAsyncJavaScript("if(typeof go!='function')return false;z=='briefing'?zeige(z):go(z);return true",
                              arguments: ["z": z], in: nil, in: .page) { [weak self] e in
            if case .success(let v) = e, v as? Bool == true { return }
            self?.lade(z)
        }
    }

    // MARK: Nachrichten der Seite

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.host == Fenster.start.host,
              let d = m.body as? [String: Any], d["art"] as? String == "erinnern",
              let liste = d["liste"] as? [[String: Any]] else { return }
        erinnere(liste)
    }

    /// Die Seite schickt immer die ganze Liste der nächsten Tage, die alte wird ersetzt. iOS merkt sich höchstens 64.
    private func erinnere(_ liste: [[String: Any]]) {
        let z = UNUserNotificationCenter.current()
        z.requestAuthorization(options: [.alert, .sound]) { darf, _ in
            guard darf else { return }
            z.removeAllPendingNotificationRequests()
            for e in liste.prefix(60) {
                guard let id = e["id"] as? String, let ms = e["t"] as? Double, let titel = e["n"] as? String else { continue }
                let wann = Date(timeIntervalSince1970: ms / 1000)
                guard wann > Date() else { continue }
                let i = UNMutableNotificationContent()
                i.title = titel
                i.body = e["x"] as? String ?? ""
                i.sound = .default
                i.userInfo = ["ziel": e["ziel"] as? String ?? ""]
                let t = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: wann)
                z.add(UNNotificationRequest(identifier: id, content: i,
                                            trigger: UNCalendarNotificationTrigger(dateMatching: t, repeats: false)))
            }
        }
    }

    func userNotificationCenter(_ c: UNUserNotificationCenter, didReceive r: UNNotificationResponse,
                                withCompletionHandler fertig: @escaping () -> Void) {
        if let z = r.notification.request.content.userInfo["ziel"] as? String, !z.isEmpty { Ziel.setze(z) }
        fertig()
    }

    func userNotificationCenter(_ c: UNUserNotificationCenter, willPresent n: UNNotification,
                                withCompletionHandler zeige: @escaping (UNNotificationPresentationOptions) -> Void) {
        zeige([.banner, .sound])
    }

    // MARK: Wege

    private func hier(_ u: URL) -> Bool { u.host == Fenster.start.host || ["about", "blob", "data"].contains(u.scheme ?? "") }

    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url, !hier(u) else { return decisionHandler(.allow) }
        decisionHandler(.cancel)
        if a.navigationType == .linkActivated { UIApplication.shared.open(u) }
    }

    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url, ["https", "spotify", "mailto", "tel"].contains(u.scheme ?? "") { UIApplication.shared.open(u) }
        return nil
    }

    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo,
                 type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(o.host == Fenster.start.host ? .grant : .deny)
    }

    /// Falls iOS die Zwischenablage nicht freigibt: den Schlüssel von Hand einfügen
    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt text: String, defaultText: String?,
                 initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        guard let oben = w.window?.rootViewController else { return completionHandler(nil) }
        let a = UIAlertController(title: text, message: nil, preferredStyle: .alert)
        a.addTextField { $0.text = defaultText; $0.autocorrectionType = .no; $0.autocapitalizationType = .none }
        a.addAction(UIAlertAction(title: "Abbrechen", style: .cancel) { _ in completionHandler(nil) })
        a.addAction(UIAlertAction(title: "Fertig", style: .default) { _ in completionHandler(a.textFields?.first?.text) })
        oben.present(a, animated: true)
    }

    /// iOS räumt bei wenig Speicher auf: dann einfach neu laden statt schwarz zu bleiben
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { lade("") }

    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) {
        guard (e as NSError).code != NSURLErrorCancelled, !ohneNetz else { return }
        ohneNetz = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in self?.ohneNetz = false; self?.lade("") }
    }
}

/// Merkt sich, wohin Siri oder eine Erinnerung will, bis die Seite bereit ist.
enum Ziel {
    static let neu = Notification.Name("ziel")
    private static var wert: String?
    static func setze(_ z: String) { wert = z; DispatchQueue.main.async { NotificationCenter.default.post(name: neu, object: nil) } }
    static func nimm() -> String? { defer { wert = nil }; return wert }
}
