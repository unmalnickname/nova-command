import SwiftUI

@main
struct StatusLineEditorApp: App {
    @StateObject private var state = StatusLineState()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(state)
                .frame(minWidth: 800, minHeight: 600)
        }
        .windowStyle(.hiddenTitleBar)
        .defaultSize(width: 900, height: 700)

        Settings {
            SettingsView()
                .environmentObject(state)
        }
    }
}
