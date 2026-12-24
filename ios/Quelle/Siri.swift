import AppIntents

/// „Hey Siri, Briefing mit Jarvis“, auch als Kurzbefehl und auf der Aktionstaste.
struct BriefingStarten: AppIntent {
    static let title: LocalizedStringResource = "Briefing starten"
    static let openAppWhenRun = true
    @MainActor func perform() async throws -> some IntentResult { Ziel.setze("briefing"); return .result() }
}

struct TrainingZeigen: AppIntent {
    static let title: LocalizedStringResource = "Training zeigen"
    static let openAppWhenRun = true
    @MainActor func perform() async throws -> some IntentResult { Ziel.setze("training"); return .result() }
}

struct Kurzbefehle: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: BriefingStarten(), phrases: ["Briefing mit \(.applicationName)", "\(.applicationName) Briefing"],
                    shortTitle: "Briefing", systemImageName: "waveform")
        AppShortcut(intent: TrainingZeigen(), phrases: ["Training mit \(.applicationName)", "\(.applicationName) Training"],
                    shortTitle: "Training", systemImageName: "figure.run")
    }
}
