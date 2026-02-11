import SwiftUI

struct ContentView: View {
    @EnvironmentObject var state: StatusLineState
    @State private var selectedTab = 0
    @State private var showingSaveAlert = false
    @State private var saveError: String?

    var body: some View {
        VStack(spacing: 0) {
            // Header
            HeaderView()

            Divider()

            // Main Content
            HStack(spacing: 0) {
                // Sidebar
                SidebarView(selectedTab: $selectedTab)
                    .frame(width: 200)

                Divider()

                // Content Area
                VStack(spacing: 0) {
                    // Live Preview
                    StatusLinePreview()
                        .padding()
                        .background(Color.black.opacity(0.9))

                    Divider()

                    // Editor Area
                    ScrollView {
                        switch selectedTab {
                        case 0:
                            ComponentsEditor()
                        case 1:
                            ColorsEditor()
                        case 2:
                            PreviewEditor()
                        case 3:
                            CommandView()
                        default:
                            ComponentsEditor()
                        }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
            }

            Divider()

            // Footer with Save Button
            FooterView(showingSaveAlert: $showingSaveAlert, saveError: $saveError)
        }
        .background(Color(NSColor.windowBackgroundColor))
        .alert("Save Result", isPresented: $showingSaveAlert) {
            Button("OK", role: .cancel) { }
        } message: {
            if let error = saveError {
                Text("Error: \(error)")
            } else {
                Text("Settings saved successfully!")
            }
        }
    }
}

// MARK: - Header View

struct HeaderView: View {
    var body: some View {
        HStack {
            Image(systemName: "terminal.fill")
                .font(.title2)
                .foregroundColor(.accentColor)

            Text("Claude Code Status Line Editor")
                .font(.title2)
                .fontWeight(.semibold)

            Spacer()

            Text("v1.0")
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .padding()
        .background(Color(NSColor.controlBackgroundColor))
    }
}

// MARK: - Sidebar View

struct SidebarView: View {
    @Binding var selectedTab: Int

    let tabs = [
        ("square.stack.3d.up", "Components"),
        ("paintpalette", "Colors"),
        ("eye", "Preview"),
        ("chevron.left.forwardslash.chevron.right", "Command")
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("EDITOR")
                .font(.caption)
                .foregroundColor(.secondary)
                .padding(.horizontal)
                .padding(.top)

            ForEach(Array(tabs.enumerated()), id: \.offset) { index, tab in
                Button(action: { selectedTab = index }) {
                    HStack {
                        Image(systemName: tab.0)
                            .frame(width: 20)
                        Text(tab.1)
                        Spacer()
                    }
                    .padding(.horizontal, 12)
                    .padding(.vertical, 8)
                    .background(selectedTab == index ? Color.accentColor.opacity(0.2) : Color.clear)
                    .cornerRadius(6)
                }
                .buttonStyle(.plain)
                .padding(.horizontal, 8)
            }

            Spacer()

            Divider()
                .padding(.horizontal)

            // Quick Actions
            Text("QUICK ACTIONS")
                .font(.caption)
                .foregroundColor(.secondary)
                .padding(.horizontal)
                .padding(.top, 8)

            Button(action: resetToDefaults) {
                HStack {
                    Image(systemName: "arrow.counterclockwise")
                        .frame(width: 20)
                    Text("Reset Defaults")
                    Spacer()
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
            }
            .buttonStyle(.plain)
            .padding(.horizontal, 8)
            .padding(.bottom)
        }
        .background(Color(NSColor.controlBackgroundColor))
    }

    func resetToDefaults() {
        // Reset logic would go here
    }
}

// MARK: - Status Line Preview

struct StatusLinePreview: View {
    @EnvironmentObject var state: StatusLineState

    var body: some View {
        VStack(spacing: 12) {
            Text("LIVE PREVIEW")
                .font(.caption)
                .foregroundColor(.gray)

            HStack(spacing: 0) {
                ForEach(Array(state.components.enumerated()), id: \.element.id) { index, component in
                    if component.enabled {
                        if index > 0 && state.components.prefix(index).contains(where: { $0.enabled }) {
                            Text(" \(state.separator) ")
                                .foregroundColor(.gray.opacity(0.5))
                        }

                        componentView(for: component)
                    }
                }
            }
            .font(.system(.body, design: .monospaced))
            .padding(.horizontal, 20)
            .padding(.vertical, 10)
            .background(Color.black.opacity(0.5))
            .cornerRadius(8)
        }
    }

    @ViewBuilder
    func componentView(for component: StatusLineComponent) -> some View {
        switch component.name {
        case "directory":
            Text(state.previewDirectory)
                .foregroundColor(.white)
        case "model":
            Text(state.previewModel)
                .foregroundColor(.white)
        case "context":
            HStack(spacing: 4) {
                Text("\(state.previewContextUsage)%")
                    .foregroundColor(state.getContextColor())
                Text("used")
                    .foregroundColor(.white)
            }
        case "outputStyle":
            Text(state.previewOutputStyle)
                .foregroundColor(.white)
        default:
            Text(component.fallback)
                .foregroundColor(.white)
        }
    }
}

// MARK: - Components Editor

struct ComponentsEditor: View {
    @EnvironmentObject var state: StatusLineState

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Status Line Components")
                .font(.headline)

            Text("Enable or disable components and drag to reorder them.")
                .font(.subheadline)
                .foregroundColor(.secondary)

            VStack(spacing: 12) {
                ForEach($state.components) { $component in
                    ComponentRow(component: $component)
                }
            }

            Divider()

            // Separator Setting
            HStack {
                Text("Separator Character:")
                    .font(.subheadline)

                TextField("Separator", text: $state.separator)
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 60)

                Text("Preview:")
                    .foregroundColor(.secondary)

                Text(state.separator)
                    .font(.system(.body, design: .monospaced))
                    .padding(.horizontal, 8)
                    .padding(.vertical, 4)
                    .background(Color.gray.opacity(0.2))
                    .cornerRadius(4)
            }

            Spacer()
        }
        .padding()
    }
}

struct ComponentRow: View {
    @Binding var component: StatusLineComponent

    var body: some View {
        HStack {
            Image(systemName: "line.3.horizontal")
                .foregroundColor(.secondary)

            Toggle(isOn: $component.enabled) {
                VStack(alignment: .leading) {
                    Text(component.displayName)
                        .font(.subheadline)
                    Text(component.jsonPath)
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
            }
            .toggleStyle(.switch)

            Spacer()

            Text(component.fallback)
                .font(.caption)
                .foregroundColor(.secondary)
                .padding(.horizontal, 8)
                .padding(.vertical, 4)
                .background(Color.gray.opacity(0.1))
                .cornerRadius(4)
        }
        .padding()
        .background(Color(NSColor.controlBackgroundColor))
        .cornerRadius(8)
    }
}

// MARK: - Colors Editor

struct ColorsEditor: View {
    @EnvironmentObject var state: StatusLineState

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Context Usage Colors")
                .font(.headline)

            Text("Configure color thresholds for context window usage.")
                .font(.subheadline)
                .foregroundColor(.secondary)

            Toggle("Enable Colors", isOn: $state.showColors)
                .padding(.bottom)

            if state.showColors {
                ForEach($state.colorThresholds) { $threshold in
                    ThresholdRow(threshold: $threshold)
                }

                // Visual Preview
                VStack(alignment: .leading, spacing: 8) {
                    Text("Color Scale Preview")
                        .font(.subheadline)
                        .foregroundColor(.secondary)

                    GeometryReader { geometry in
                        HStack(spacing: 0) {
                            ForEach(state.colorThresholds) { threshold in
                                let width = CGFloat(threshold.max - threshold.min + 1) / 100.0 * geometry.size.width
                                Rectangle()
                                    .fill(threshold.color)
                                    .frame(width: width)
                            }
                        }
                        .cornerRadius(4)
                    }
                    .frame(height: 30)

                    HStack {
                        Text("0%")
                        Spacer()
                        Text("50%")
                        Spacer()
                        Text("100%")
                    }
                    .font(.caption)
                    .foregroundColor(.secondary)
                }
                .padding()
                .background(Color(NSColor.controlBackgroundColor))
                .cornerRadius(8)
            }

            Spacer()
        }
        .padding()
    }
}

struct ThresholdRow: View {
    @Binding var threshold: ColorThreshold

    let availableColors: [(String, Color)] = [
        ("Green", .green),
        ("Yellow", .yellow),
        ("Orange", .orange),
        ("Red", .red),
        ("Blue", .blue),
        ("Cyan", .cyan),
        ("Purple", .purple)
    ]

    var body: some View {
        HStack {
            Circle()
                .fill(threshold.color)
                .frame(width: 20, height: 20)

            Text(threshold.label)
                .frame(width: 80, alignment: .leading)

            Text("\(threshold.min)% - \(threshold.max)%")
                .font(.system(.body, design: .monospaced))
                .frame(width: 100)

            Spacer()

            Picker("Color", selection: Binding(
                get: { threshold.color },
                set: { threshold.color = $0 }
            )) {
                ForEach(availableColors, id: \.0) { name, color in
                    HStack {
                        Circle()
                            .fill(color)
                            .frame(width: 12, height: 12)
                        Text(name)
                    }
                    .tag(color)
                }
            }
            .frame(width: 120)
        }
        .padding()
        .background(Color(NSColor.controlBackgroundColor))
        .cornerRadius(8)
    }
}

// MARK: - Preview Editor

struct PreviewEditor: View {
    @EnvironmentObject var state: StatusLineState

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Preview Values")
                .font(.headline)

            Text("Adjust preview values to see how your status line will look.")
                .font(.subheadline)
                .foregroundColor(.secondary)

            VStack(spacing: 16) {
                HStack {
                    Text("Directory:")
                        .frame(width: 120, alignment: .trailing)
                    TextField("Directory", text: $state.previewDirectory)
                        .textFieldStyle(.roundedBorder)
                }

                HStack {
                    Text("Model:")
                        .frame(width: 120, alignment: .trailing)
                    TextField("Model", text: $state.previewModel)
                        .textFieldStyle(.roundedBorder)
                }

                HStack {
                    Text("Context Usage:")
                        .frame(width: 120, alignment: .trailing)
                    Slider(value: Binding(
                        get: { Double(state.previewContextUsage) },
                        set: { state.previewContextUsage = Int($0) }
                    ), in: 0...100, step: 1)
                    Text("\(state.previewContextUsage)%")
                        .font(.system(.body, design: .monospaced))
                        .frame(width: 50)
                        .foregroundColor(state.getContextColor())
                }

                HStack {
                    Text("Output Style:")
                        .frame(width: 120, alignment: .trailing)
                    TextField("Output Style", text: $state.previewOutputStyle)
                        .textFieldStyle(.roundedBorder)
                }
            }
            .padding()
            .background(Color(NSColor.controlBackgroundColor))
            .cornerRadius(8)

            Spacer()
        }
        .padding()
    }
}

// MARK: - Command View

struct CommandView: View {
    @EnvironmentObject var state: StatusLineState
    @State private var generatedCommand: String = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Generated Command")
                .font(.headline)

            Text("This is the shell command that will be saved to your settings.")
                .font(.subheadline)
                .foregroundColor(.secondary)

            ScrollView {
                Text(state.generateCommand())
                    .font(.system(.caption, design: .monospaced))
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.black.opacity(0.8))
                    .foregroundColor(.green)
                    .cornerRadius(8)
            }
            .frame(maxHeight: 300)

            HStack {
                Button(action: copyToClipboard) {
                    Label("Copy Command", systemImage: "doc.on.doc")
                }

                Spacer()
            }

            Spacer()
        }
        .padding()
    }

    func copyToClipboard() {
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(state.generateCommand(), forType: .string)
    }
}

// MARK: - Footer View

struct FooterView: View {
    @EnvironmentObject var state: StatusLineState
    @Binding var showingSaveAlert: Bool
    @Binding var saveError: String?

    var body: some View {
        HStack {
            Text("~/.claude/settings.json")
                .font(.caption)
                .foregroundColor(.secondary)

            Spacer()

            Button("Cancel") {
                NSApplication.shared.terminate(nil)
            }
            .keyboardShortcut(.cancelAction)

            Button("Save Settings") {
                saveSettings()
            }
            .keyboardShortcut(.defaultAction)
            .buttonStyle(.borderedProminent)
        }
        .padding()
        .background(Color(NSColor.controlBackgroundColor))
    }

    func saveSettings() {
        do {
            let command = state.generateCommand()
            try SettingsManager.shared.updateStatusLine(command: command)
            saveError = nil
            showingSaveAlert = true
        } catch {
            saveError = error.localizedDescription
            showingSaveAlert = true
        }
    }
}

// MARK: - Settings View

struct SettingsView: View {
    var body: some View {
        Form {
            Text("Status Line Editor Settings")
                .font(.headline)

            Text("Additional settings can be configured here.")
                .foregroundColor(.secondary)
        }
        .padding()
        .frame(width: 400, height: 200)
    }
}

// Preview available in Xcode
struct ContentView_Previews: PreviewProvider {
    static var previews: some View {
        ContentView()
            .environmentObject(StatusLineState())
            .frame(width: 900, height: 700)
    }
}
