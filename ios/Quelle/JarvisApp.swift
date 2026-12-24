import SwiftUI
import AVFoundation

/// Einstieg: ein schwarzer Bildschirm, darauf Jarvis über die volle Fläche.
@main
struct JarvisApp: App {
    init() {
        // Das Briefing läuft weiter, wenn der Bildschirm aus ist, und auch bei stummem iPhone
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)
    }

    var body: some Scene {
        WindowGroup {
            Fenster()
                .ignoresSafeArea()
                .background(Color.black.ignoresSafeArea())
                .persistentSystemOverlays(.hidden)
        }
    }
}
