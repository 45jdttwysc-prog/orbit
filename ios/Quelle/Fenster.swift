import SwiftUI
import UIKit
import WebKit

/// Zeigt die Seite an und verbindet sie mit dem iPhone.
struct Fenster: UIViewRepresentable {
    static let start = URL(string: "https://45jdttwysc-prog.github.io/orbit/")!

    func makeCoordinator() -> Bruecke { Bruecke() }

    func makeUIView(context: Context) -> WKWebView {
        let c = WKWebViewConfiguration()
        c.limitsNavigationsToAppBoundDomains = true
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        // Daran erkennt die Seite, dass sie als App läuft
        c.userContentController.addUserScript(
            WKUserScript(source: "window.__nativ=1", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        c.userContentController.add(context.coordinator, name: "jarvis")

        let w = WKWebView(frame: .zero, configuration: c)
        w.isOpaque = false
        w.backgroundColor = .black
        w.scrollView.backgroundColor = .black
        w.scrollView.contentInsetAdjustmentBehavior = .never
        w.scrollView.bounces = false
        w.allowsLinkPreview = false
        w.navigationDelegate = context.coordinator
        w.uiDelegate = context.coordinator
        context.coordinator.verbinde(w)
        return w
    }

    func updateUIView(_ w: WKWebView, context: Context) {}
}
