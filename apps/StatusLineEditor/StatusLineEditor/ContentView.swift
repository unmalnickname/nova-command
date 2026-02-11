import SwiftUI

struct ContentView: View {
    @EnvironmentObject var state: StatusLineState
    @State private var selectedTab = 0
    @State private var showingSaveAlert = false
    @State private var saveError: String?
    @State private var searchText = ""

    var body: some View {
        VStack(spacing: 0) {
            // Header
            HeaderView()

            Divider()

            // Live Preview - Always visible at top
            StatusLinePreview()
                .frame(height: 80)
                .background(Color.black)

            Divider()

            // Main Content Area
            HSplitView {
                // Sidebar
                SidebarView(selectedTab: $selectedTab)
                    .frame(minWidth: 180, maxWidth: 220)

                // Content Area - fills remaining space
                VStack(spacing: 0) {
                    // Editor Area
                    Group {
                        switch selectedTab {
                        case 0:
                            ThemesView()
                        case 1:
                            ComponentsEditor(searchText: $searchText)
                        case 2:
                            ColorsEditor()
                        case 3:
                            PreviewEditor()
                        case 4:
                            CommandView()
                        default:
                            ThemesView()
                        }
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }

            Divider()

            // Footer with Save Button
            FooterView(showingSaveAlert: $showingSaveAlert, saveError: $saveError)
                .frame(height: 50)
        }
        .frame(minWidth: 900, minHeight: 650)
        .background(Color(NSColor.windowBackgroundColor))
        .alert("Save Result", isPresented: $showingSaveAlert) {
            Button("OK", role: .cancel) { }
        } message: {
            if let error = saveError {
                Text("Error: \(error)")
            } else {
                Text("Settings saved successfully to ~/.claude/settings.json")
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

            Text("v2.0")
                .font(.caption)
                .foregroundColor(.secondary)
                .padding(.horizontal, 8)
                .padding(.vertical, 4)
                .background(Color.accentColor.opacity(0.2))
                .cornerRadius(4)
        }
        .padding(.horizontal)
        .padding(.vertical, 12)
        .background(Color(NSColor.controlBackgroundColor))
    }
}

// MARK: - Sidebar View

struct SidebarView: View {
    @Binding var selectedTab: Int

    let tabs = [
        ("paintbrush.fill", "Themes"),
        ("square.stack.3d.up", "Components"),
        ("paintpalette.fill", "Colors"),
        ("eye.fill", "Preview"),
        ("chevron.left.forwardslash.chevron.right", "Command")
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("EDITOR")
                .font(.caption)
                .fontWeight(.semibold)
                .foregroundColor(.secondary)
                .padding(.horizontal)
                .padding(.top, 12)

            ForEach(Array(tabs.enumerated()), id: \.offset) { index, tab in
                Button(action: { selectedTab = index }) {
                    HStack(spacing: 10) {
                        Image(systemName: tab.0)
                            .font(.system(size: 14))
                            .frame(width: 20)
                            .foregroundColor(selectedTab == index ? .accentColor : .secondary)
                        Text(tab.1)
                            .font(.system(size: 13))
                        Spacer()
                    }
                    .padding(.horizontal, 12)
                    .padding(.vertical, 8)
                    .background(selectedTab == index ? Color.accentColor.opacity(0.15) : Color.clear)
                    .cornerRadius(6)
                }
                .buttonStyle(.plain)
                .padding(.horizontal, 8)
            }

            Spacer()

            Divider()
                .padding(.horizontal)

            // Stats
            VStack(alignment: .leading, spacing: 8) {
                Text("ENABLED")
                    .font(.caption)
                    .fontWeight(.semibold)
                    .foregroundColor(.secondary)

                HStack {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundColor(.green)
                    Text("\(enabledCount) components")
                        .font(.caption)
                }
            }
            .padding(.horizontal)
            .padding(.bottom, 12)
        }
        .frame(maxHeight: .infinity)
        .background(Color(NSColor.controlBackgroundColor))
    }

    @EnvironmentObject var state: StatusLineState

    var enabledCount: Int {
        state.components.filter { $0.enabled }.count
    }
}

// MARK: - Status Line Preview

struct StatusLinePreview: View {
    @EnvironmentObject var state: StatusLineState

    var body: some View {
        VStack(spacing: 8) {
            Text("LIVE PREVIEW")
                .font(.caption)
                .fontWeight(.semibold)
                .foregroundColor(.gray)

            HStack(spacing: 0) {
                let enabledComps = state.components.filter { $0.enabled }
                ForEach(Array(enabledComps.enumerated()), id: \.element.id) { index, component in
                    if index > 0 {
                        Text(" \(state.separator) ")
                            .foregroundColor(state.dimSeparators ? .gray.opacity(0.5) : .white)
                    }
                    componentView(for: component)
                }
            }
            .font(.system(size: 14, design: .monospaced))
            .padding(.horizontal, 24)
            .padding(.vertical, 12)
            .background(Color.black.opacity(0.6))
            .cornerRadius(8)
            .overlay(
                RoundedRectangle(cornerRadius: 8)
                    .stroke(Color.gray.opacity(0.3), lineWidth: 1)
            )
        }
        .frame(maxWidth: .infinity)
        .padding()
    }

    @ViewBuilder
    func componentView(for component: StatusLineComponent) -> some View {
        switch component.name {
        case "directory":
            Text(state.previewDirectory)
                .foregroundColor(.white)
        case "fullPath":
            Text(state.previewFullPath)
                .foregroundColor(.white)
        case "projectName":
            Text(state.previewDirectory)
                .foregroundColor(.white)
        case "model":
            Text(state.previewModel)
                .foregroundColor(.white)
        case "modelId":
            Text(state.previewModelId)
                .foregroundColor(.white)
        case "context":
            HStack(spacing: 4) {
                Text("\(state.previewContextUsage)%")
                    .foregroundColor(state.showColors ? state.getContextColor() : .white)
                Text("used")
                    .foregroundColor(.white)
            }
        case "contextTokens":
            Text("\(state.previewContextTokens)tk")
                .foregroundColor(.white)
        case "maxTokens":
            Text("\(state.previewMaxTokens)")
                .foregroundColor(.white)
        case "outputStyle":
            Text(state.previewOutputStyle)
                .foregroundColor(.white)
        case "gitBranch":
            HStack(spacing: 2) {
                Image(systemName: "arrow.triangle.branch")
                    .font(.system(size: 10))
                Text(state.previewGitBranch)
            }
            .foregroundColor(.cyan)
        case "gitStatus":
            Text(state.previewGitStatus)
                .foregroundColor(.green)
        case "gitDirty":
            Text(state.previewGitDirty ? "*" : "")
                .foregroundColor(.yellow)
        case "gitAhead":
            if state.previewGitAhead > 0 {
                Text("↑\(state.previewGitAhead)")
                    .foregroundColor(.green)
            }
        case "gitBehind":
            if state.previewGitBehind > 0 {
                Text("↓\(state.previewGitBehind)")
                    .foregroundColor(.red)
            }
        case "time":
            Text(state.previewTime)
                .foregroundColor(.white)
        case "date":
            Text(state.previewDate)
                .foregroundColor(.white)
        case "user":
            Text(state.previewUser)
                .foregroundColor(.white)
        case "hostname":
            Text(state.previewHostname)
                .foregroundColor(.white)
        case "vimMode":
            Text(state.previewVimMode)
                .foregroundColor(.purple)
                .fontWeight(.bold)
        case "messageCount":
            Text("\(state.previewMessageCount) msgs")
                .foregroundColor(.white)
        case "taskCount":
            Text("\(state.previewTaskCount) tasks")
                .foregroundColor(.white)
        default:
            Text(component.fallback)
                .foregroundColor(.white)
        }
    }
}

// MARK: - Themes View

struct ThemesView: View {
    @EnvironmentObject var state: StatusLineState
    @State private var selectedTheme: UUID?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Quick Start Themes")
                        .font(.headline)
                    Text("Select a preset theme or customize individual components.")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                }
                .padding(.horizontal)
                .padding(.top)

                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 16) {
                    ForEach(state.themes) { theme in
                        ThemeCard(theme: theme, isSelected: selectedTheme == theme.id) {
                            selectedTheme = theme.id
                            state.applyTheme(theme)
                        }
                    }
                }
                .padding(.horizontal)

                Divider()
                    .padding(.vertical)

                // Options
                VStack(alignment: .leading, spacing: 16) {
                    Text("Options")
                        .font(.headline)
                        .padding(.horizontal)

                    VStack(spacing: 12) {
                        HStack {
                            Text("Separator:")
                            TextField("", text: $state.separator)
                                .textFieldStyle(.roundedBorder)
                                .frame(width: 60)

                            Spacer()

                            Toggle("Dim Separators", isOn: $state.dimSeparators)
                        }

                        HStack {
                            Toggle("Color-coded Context", isOn: $state.showColors)
                            Spacer()
                        }
                    }
                    .padding()
                    .background(Color(NSColor.controlBackgroundColor))
                    .cornerRadius(8)
                    .padding(.horizontal)
                }

                Spacer(minLength: 20)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct ThemeCard: View {
    let theme: StatusLineTheme
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Image(systemName: theme.icon)
                        .font(.title2)
                        .foregroundColor(isSelected ? .white : .accentColor)

                    Spacer()

                    if isSelected {
                        Image(systemName: "checkmark.circle.fill")
                            .foregroundColor(.white)
                    }
                }

                Text(theme.name)
                    .font(.headline)
                    .foregroundColor(isSelected ? .white : .primary)

                Text(theme.description)
                    .font(.caption)
                    .foregroundColor(isSelected ? .white.opacity(0.8) : .secondary)

                Text("\(theme.components.count) components")
                    .font(.caption2)
                    .foregroundColor(isSelected ? .white.opacity(0.6) : .gray)
            }
            .padding()
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(isSelected ? Color.accentColor : Color(NSColor.controlBackgroundColor))
            .cornerRadius(12)
            .overlay(
                RoundedRectangle(cornerRadius: 12)
                    .stroke(isSelected ? Color.clear : Color.gray.opacity(0.2), lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Components Editor

struct ComponentsEditor: View {
    @EnvironmentObject var state: StatusLineState
    @Binding var searchText: String
    @State private var expandedCategories: Set<ComponentCategory> = Set(ComponentCategory.allCases)

    var filteredComponents: [StatusLineComponent] {
        if searchText.isEmpty {
            return state.components
        }
        return state.components.filter {
            $0.displayName.localizedCaseInsensitiveContains(searchText) ||
            $0.description.localizedCaseInsensitiveContains(searchText)
        }
    }

    var body: some View {
        VStack(spacing: 0) {
            // Search bar
            HStack {
                Image(systemName: "magnifyingglass")
                    .foregroundColor(.secondary)
                TextField("Search components...", text: $searchText)
                    .textFieldStyle(.plain)
                if !searchText.isEmpty {
                    Button(action: { searchText = "" }) {
                        Image(systemName: "xmark.circle.fill")
                            .foregroundColor(.secondary)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(10)
            .background(Color(NSColor.controlBackgroundColor))
            .cornerRadius(8)
            .padding()

            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    ForEach(ComponentCategory.allCases, id: \.self) { category in
                        let categoryComponents = filteredComponents.filter { $0.category == category }
                        if !categoryComponents.isEmpty {
                            CategorySection(
                                category: category,
                                components: categoryComponents,
                                isExpanded: expandedCategories.contains(category),
                                toggleExpanded: {
                                    if expandedCategories.contains(category) {
                                        expandedCategories.remove(category)
                                    } else {
                                        expandedCategories.insert(category)
                                    }
                                }
                            )
                        }
                    }
                }
                .padding()
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct CategorySection: View {
    @EnvironmentObject var state: StatusLineState
    let category: ComponentCategory
    let components: [StatusLineComponent]
    let isExpanded: Bool
    let toggleExpanded: () -> Void

    var enabledCount: Int {
        components.filter { $0.enabled }.count
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Button(action: toggleExpanded) {
                HStack {
                    Image(systemName: isExpanded ? "chevron.down" : "chevron.right")
                        .font(.caption)
                        .foregroundColor(.secondary)
                        .frame(width: 16)

                    Text(category.rawValue)
                        .font(.headline)

                    Text("\(enabledCount)/\(components.count)")
                        .font(.caption)
                        .foregroundColor(.secondary)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Color.gray.opacity(0.2))
                        .cornerRadius(4)

                    Spacer()
                }
            }
            .buttonStyle(.plain)

            if isExpanded {
                VStack(spacing: 8) {
                    ForEach(components) { component in
                        ComponentRow(component: binding(for: component))
                    }
                }
            }
        }
        .padding()
        .background(Color(NSColor.controlBackgroundColor))
        .cornerRadius(10)
    }

    func binding(for component: StatusLineComponent) -> Binding<StatusLineComponent> {
        guard let index = state.components.firstIndex(where: { $0.id == component.id }) else {
            fatalError("Component not found")
        }
        return $state.components[index]
    }
}

struct ComponentRow: View {
    @Binding var component: StatusLineComponent

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: component.icon)
                .font(.system(size: 16))
                .foregroundColor(component.enabled ? .accentColor : .secondary)
                .frame(width: 24)

            VStack(alignment: .leading, spacing: 2) {
                Text(component.displayName)
                    .font(.system(size: 13, weight: .medium))
                Text(component.description)
                    .font(.caption)
                    .foregroundColor(.secondary)
                    .lineLimit(1)
            }

            Spacer()

            Text(component.jsonPath)
                .font(.system(size: 10, design: .monospaced))
                .foregroundColor(.gray.opacity(0.6))
                .lineLimit(1)

            Toggle("", isOn: $component.enabled)
                .toggleStyle(.switch)
                .scaleEffect(0.8)
        }
        .padding(.vertical, 6)
        .padding(.horizontal, 8)
        .background(component.enabled ? Color.accentColor.opacity(0.05) : Color.clear)
        .cornerRadius(6)
    }
}

// MARK: - Colors Editor

struct ColorsEditor: View {
    @EnvironmentObject var state: StatusLineState

    let availableColors: [(String, Color)] = [
        ("green", .green),
        ("yellow", .yellow),
        ("orange", .orange),
        ("red", .red),
        ("blue", .blue),
        ("cyan", .cyan),
        ("purple", .purple),
        ("white", .white)
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Context Usage Colors")
                        .font(.headline)
                    Text("Configure color thresholds for context window usage indicator.")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                }
                .padding(.horizontal)
                .padding(.top)

                Toggle("Enable Color Coding", isOn: $state.showColors)
                    .padding(.horizontal)

                if state.showColors {
                    VStack(spacing: 12) {
                        ForEach($state.colorThresholds) { $threshold in
                            ThresholdRow(threshold: $threshold, availableColors: availableColors)
                        }
                    }
                    .padding(.horizontal)

                    // Visual Preview
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Color Scale")
                            .font(.subheadline)
                            .fontWeight(.medium)

                        GeometryReader { geometry in
                            HStack(spacing: 0) {
                                ForEach(state.colorThresholds) { threshold in
                                    let width = CGFloat(threshold.max - threshold.min + 1) / 100.0 * geometry.size.width
                                    VStack {
                                        Rectangle()
                                            .fill(threshold.color)
                                        Text("\(threshold.min)-\(threshold.max)%")
                                            .font(.caption2)
                                            .foregroundColor(.secondary)
                                    }
                                    .frame(width: width)
                                }
                            }
                            .cornerRadius(6)
                        }
                        .frame(height: 50)

                        // Test slider
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Test the colors:")
                                .font(.caption)
                                .foregroundColor(.secondary)

                            HStack {
                                Slider(value: Binding(
                                    get: { Double(state.previewContextUsage) },
                                    set: { state.previewContextUsage = Int($0) }
                                ), in: 0...100, step: 1)

                                Text("\(state.previewContextUsage)%")
                                    .font(.system(.body, design: .monospaced))
                                    .foregroundColor(state.getContextColor())
                                    .frame(width: 50)
                            }
                        }
                    }
                    .padding()
                    .background(Color(NSColor.controlBackgroundColor))
                    .cornerRadius(10)
                    .padding(.horizontal)
                }

                Spacer(minLength: 20)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct ThresholdRow: View {
    @Binding var threshold: ColorThreshold
    let availableColors: [(String, Color)]

    var body: some View {
        HStack(spacing: 16) {
            Circle()
                .fill(threshold.color)
                .frame(width: 24, height: 24)
                .overlay(Circle().stroke(Color.gray.opacity(0.3), lineWidth: 1))

            VStack(alignment: .leading, spacing: 2) {
                Text(threshold.label)
                    .font(.system(size: 13, weight: .medium))
                Text("\(threshold.min)% - \(threshold.max)%")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }

            Spacer()

            Picker("", selection: $threshold.colorName) {
                ForEach(availableColors, id: \.0) { name, color in
                    HStack {
                        Circle()
                            .fill(color)
                            .frame(width: 12, height: 12)
                        Text(name.capitalized)
                    }
                    .tag(name)
                }
            }
            .frame(width: 120)
            .onChange(of: threshold.colorName) { _, newValue in
                if let color = availableColors.first(where: { $0.0 == newValue })?.1 {
                    threshold.color = color
                }
            }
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
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Preview Values")
                        .font(.headline)
                    Text("Adjust these values to see how your status line will look with different data.")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                }
                .padding(.horizontal)
                .padding(.top)

                // Workspace
                PreviewSection(title: "Workspace", icon: "folder.fill") {
                    PreviewField(label: "Directory", value: $state.previewDirectory)
                    PreviewField(label: "Full Path", value: $state.previewFullPath)
                }

                // Model
                PreviewSection(title: "Model & Context", icon: "cpu.fill") {
                    PreviewField(label: "Model Name", value: $state.previewModel)
                    PreviewField(label: "Model ID", value: $state.previewModelId)
                    PreviewField(label: "Output Style", value: $state.previewOutputStyle)

                    HStack {
                        Text("Context Usage:")
                            .frame(width: 120, alignment: .trailing)
                        Slider(value: Binding(
                            get: { Double(state.previewContextUsage) },
                            set: { state.previewContextUsage = Int($0) }
                        ), in: 0...100, step: 1)
                        Text("\(state.previewContextUsage)%")
                            .font(.system(.body, design: .monospaced))
                            .foregroundColor(state.getContextColor())
                            .frame(width: 50)
                    }

                    PreviewNumberField(label: "Context Tokens", value: $state.previewContextTokens)
                    PreviewNumberField(label: "Max Tokens", value: $state.previewMaxTokens)
                }

                // Git
                PreviewSection(title: "Git", icon: "arrow.triangle.branch") {
                    PreviewField(label: "Branch", value: $state.previewGitBranch)
                    PreviewField(label: "Status", value: $state.previewGitStatus)

                    HStack {
                        Text("Dirty:")
                            .frame(width: 120, alignment: .trailing)
                        Toggle("", isOn: $state.previewGitDirty)
                        Spacer()
                    }

                    PreviewNumberField(label: "Ahead", value: $state.previewGitAhead)
                    PreviewNumberField(label: "Behind", value: $state.previewGitBehind)
                }

                // System
                PreviewSection(title: "System", icon: "desktopcomputer") {
                    PreviewField(label: "Time", value: $state.previewTime)
                    PreviewField(label: "Date", value: $state.previewDate)
                    PreviewField(label: "User", value: $state.previewUser)
                    PreviewField(label: "Hostname", value: $state.previewHostname)
                    PreviewField(label: "Vim Mode", value: $state.previewVimMode)
                }

                // Session
                PreviewSection(title: "Session", icon: "bubble.left.and.bubble.right") {
                    PreviewNumberField(label: "Messages", value: $state.previewMessageCount)
                    PreviewNumberField(label: "Tasks", value: $state.previewTaskCount)
                }

                Spacer(minLength: 20)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct PreviewSection<Content: View>: View {
    let title: String
    let icon: String
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Image(systemName: icon)
                    .foregroundColor(.accentColor)
                Text(title)
                    .font(.subheadline)
                    .fontWeight(.medium)
            }

            VStack(spacing: 8) {
                content
            }
        }
        .padding()
        .background(Color(NSColor.controlBackgroundColor))
        .cornerRadius(10)
        .padding(.horizontal)
    }
}

struct PreviewField: View {
    let label: String
    @Binding var value: String

    var body: some View {
        HStack {
            Text("\(label):")
                .frame(width: 120, alignment: .trailing)
            TextField("", text: $value)
                .textFieldStyle(.roundedBorder)
        }
    }
}

struct PreviewNumberField: View {
    let label: String
    @Binding var value: Int

    var body: some View {
        HStack {
            Text("\(label):")
                .frame(width: 120, alignment: .trailing)
            TextField("", value: $value, format: .number)
                .textFieldStyle(.roundedBorder)
                .frame(width: 100)
            Spacer()
        }
    }
}

// MARK: - Command View

struct CommandView: View {
    @EnvironmentObject var state: StatusLineState
    @State private var copied = false

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Generated Shell Command")
                    .font(.headline)
                Text("This command will be saved to your ~/.claude/settings.json file.")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
            }
            .padding()

            ScrollView {
                Text(state.generateCommand())
                    .font(.system(size: 11, design: .monospaced))
                    .foregroundColor(.green)
                    .textSelection(.enabled)
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            .background(Color.black.opacity(0.9))
            .cornerRadius(8)
            .padding(.horizontal)

            HStack {
                Button(action: {
                    NSPasteboard.general.clearContents()
                    NSPasteboard.general.setString(state.generateCommand(), forType: .string)
                    copied = true
                    DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
                        copied = false
                    }
                }) {
                    Label(copied ? "Copied!" : "Copy Command", systemImage: copied ? "checkmark" : "doc.on.doc")
                }
                .buttonStyle(.bordered)

                Spacer()
            }
            .padding()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

// MARK: - Footer View

struct FooterView: View {
    @EnvironmentObject var state: StatusLineState
    @Binding var showingSaveAlert: Bool
    @Binding var saveError: String?

    var body: some View {
        HStack {
            Image(systemName: "doc.text")
                .foregroundColor(.secondary)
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
        .padding(.horizontal)
        .frame(maxHeight: .infinity)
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

// MARK: - Preview

struct ContentView_Previews: PreviewProvider {
    static var previews: some View {
        ContentView()
            .environmentObject(StatusLineState())
            .frame(width: 900, height: 700)
    }
}
