import Foundation
import SwiftUI

// MARK: - Settings Models

struct ClaudeSettings: Codable {
    var statusLine: StatusLineConfig?
    var hooks: [String: [HookMatcher]]?
    var permissions: Permissions?

    enum CodingKeys: String, CodingKey {
        case statusLine, hooks, permissions
    }
}

struct StatusLineConfig: Codable {
    var type: String
    var command: String
}

struct HookMatcher: Codable {
    var matcher: String
    var hooks: [Hook]
}

struct Hook: Codable {
    var type: String
    var command: String
}

struct Permissions: Codable {
    var allow: [String]?
    var defaultMode: String?
}

// MARK: - Status Line Components

struct StatusLineComponent: Identifiable, Equatable {
    let id = UUID()
    var name: String
    var enabled: Bool
    var jsonPath: String
    var displayName: String
    var fallback: String
    var icon: String
    var category: ComponentCategory
    var description: String
}

enum ComponentCategory: String, CaseIterable {
    case workspace = "Workspace"
    case model = "Model & Context"
    case git = "Git"
    case session = "Session"
    case system = "System"
}

struct ColorThreshold: Identifiable {
    let id = UUID()
    var min: Int
    var max: Int
    var color: Color
    var colorName: String
    var label: String
}

// MARK: - Preset Themes

struct StatusLineTheme: Identifiable {
    let id = UUID()
    var name: String
    var description: String
    var components: [String]
    var separator: String
    var icon: String
}

// MARK: - App State

class StatusLineState: ObservableObject {
    @Published var components: [StatusLineComponent] = [
        // Workspace
        StatusLineComponent(name: "directory", enabled: true, jsonPath: ".workspace.current_dir", displayName: "Current Directory", fallback: "~", icon: "folder.fill", category: .workspace, description: "Shows the current working directory name"),
        StatusLineComponent(name: "fullPath", enabled: false, jsonPath: ".workspace.current_dir", displayName: "Full Path", fallback: "~", icon: "folder", category: .workspace, description: "Shows the complete file path"),
        StatusLineComponent(name: "projectName", enabled: false, jsonPath: ".workspace.project_name", displayName: "Project Name", fallback: "project", icon: "doc.text.fill", category: .workspace, description: "Shows the project name"),

        // Model & Context
        StatusLineComponent(name: "model", enabled: true, jsonPath: ".model.display_name", displayName: "Model Name", fallback: "Claude", icon: "cpu.fill", category: .model, description: "Shows the active Claude model"),
        StatusLineComponent(name: "modelId", enabled: false, jsonPath: ".model.id", displayName: "Model ID", fallback: "claude-3", icon: "cpu", category: .model, description: "Shows the model identifier"),
        StatusLineComponent(name: "context", enabled: true, jsonPath: ".context_window.used_percentage", displayName: "Context Usage %", fallback: "0", icon: "chart.pie.fill", category: .model, description: "Shows context window usage percentage"),
        StatusLineComponent(name: "contextTokens", enabled: false, jsonPath: ".context_window.used_tokens", displayName: "Context Tokens", fallback: "0", icon: "number", category: .model, description: "Shows tokens used in context"),
        StatusLineComponent(name: "maxTokens", enabled: false, jsonPath: ".context_window.max_tokens", displayName: "Max Tokens", fallback: "200000", icon: "number.circle", category: .model, description: "Shows maximum context tokens"),
        StatusLineComponent(name: "outputStyle", enabled: true, jsonPath: ".output_style.name", displayName: "Output Style", fallback: "default", icon: "text.alignleft", category: .model, description: "Shows current output style"),

        // Git
        StatusLineComponent(name: "gitBranch", enabled: false, jsonPath: ".git.branch", displayName: "Git Branch", fallback: "main", icon: "arrow.triangle.branch", category: .git, description: "Shows current git branch"),
        StatusLineComponent(name: "gitStatus", enabled: false, jsonPath: ".git.status", displayName: "Git Status", fallback: "clean", icon: "checkmark.circle", category: .git, description: "Shows git working tree status"),
        StatusLineComponent(name: "gitDirty", enabled: false, jsonPath: ".git.dirty", displayName: "Git Dirty Flag", fallback: "", icon: "exclamationmark.triangle", category: .git, description: "Shows * if there are uncommitted changes"),
        StatusLineComponent(name: "gitAhead", enabled: false, jsonPath: ".git.ahead", displayName: "Commits Ahead", fallback: "0", icon: "arrow.up.circle", category: .git, description: "Shows commits ahead of remote"),
        StatusLineComponent(name: "gitBehind", enabled: false, jsonPath: ".git.behind", displayName: "Commits Behind", fallback: "0", icon: "arrow.down.circle", category: .git, description: "Shows commits behind remote"),

        // Session
        StatusLineComponent(name: "sessionId", enabled: false, jsonPath: ".session.id", displayName: "Session ID", fallback: "", icon: "person.crop.circle", category: .session, description: "Shows current session identifier"),
        StatusLineComponent(name: "conversationId", enabled: false, jsonPath: ".conversation.id", displayName: "Conversation ID", fallback: "", icon: "bubble.left.and.bubble.right", category: .session, description: "Shows conversation identifier"),
        StatusLineComponent(name: "messageCount", enabled: false, jsonPath: ".conversation.message_count", displayName: "Message Count", fallback: "0", icon: "text.bubble", category: .session, description: "Shows number of messages"),
        StatusLineComponent(name: "taskCount", enabled: false, jsonPath: ".tasks.active_count", displayName: "Active Tasks", fallback: "0", icon: "checklist", category: .session, description: "Shows number of active tasks"),

        // System
        StatusLineComponent(name: "time", enabled: false, jsonPath: ".system.time", displayName: "Current Time", fallback: "", icon: "clock.fill", category: .system, description: "Shows current time"),
        StatusLineComponent(name: "date", enabled: false, jsonPath: ".system.date", displayName: "Current Date", fallback: "", icon: "calendar", category: .system, description: "Shows current date"),
        StatusLineComponent(name: "user", enabled: false, jsonPath: ".system.user", displayName: "Username", fallback: "", icon: "person.fill", category: .system, description: "Shows current username"),
        StatusLineComponent(name: "hostname", enabled: false, jsonPath: ".system.hostname", displayName: "Hostname", fallback: "", icon: "desktopcomputer", category: .system, description: "Shows machine hostname"),
        StatusLineComponent(name: "shell", enabled: false, jsonPath: ".system.shell", displayName: "Shell", fallback: "zsh", icon: "terminal.fill", category: .system, description: "Shows current shell"),
        StatusLineComponent(name: "vimMode", enabled: false, jsonPath: ".vim.mode", displayName: "Vim Mode", fallback: "", icon: "v.square.fill", category: .system, description: "Shows vim mode (normal/insert/visual)"),
    ]

    @Published var colorThresholds: [ColorThreshold] = [
        ColorThreshold(min: 0, max: 49, color: .green, colorName: "green", label: "Low Usage"),
        ColorThreshold(min: 50, max: 79, color: .yellow, colorName: "yellow", label: "Medium Usage"),
        ColorThreshold(min: 80, max: 100, color: .red, colorName: "red", label: "High Usage")
    ]

    @Published var themes: [StatusLineTheme] = [
        StatusLineTheme(name: "Minimal", description: "Just the essentials", components: ["directory", "model"], separator: "│", icon: "square"),
        StatusLineTheme(name: "Standard", description: "Directory, model, and context", components: ["directory", "model", "context"], separator: "│", icon: "square.grid.2x2"),
        StatusLineTheme(name: "Rich Context", description: "Full context awareness", components: ["directory", "model", "context", "outputStyle"], separator: "│", icon: "square.grid.3x3"),
        StatusLineTheme(name: "Developer", description: "With git information", components: ["directory", "gitBranch", "gitDirty", "model", "context"], separator: "│", icon: "hammer"),
        StatusLineTheme(name: "Full Info", description: "Everything visible", components: ["directory", "gitBranch", "model", "context", "contextTokens", "outputStyle", "time"], separator: "│", icon: "square.stack.3d.up.fill"),
    ]

    @Published var separator: String = "│"
    @Published var showColors: Bool = true
    @Published var dimSeparators: Bool = true

    // Preview values
    @Published var previewDirectory: String = "nova-command"
    @Published var previewFullPath: String = "~/projects/nova-command"
    @Published var previewModel: String = "Claude Opus 4.5"
    @Published var previewModelId: String = "claude-opus-4-5-20251101"
    @Published var previewContextUsage: Int = 25
    @Published var previewContextTokens: Int = 50000
    @Published var previewMaxTokens: Int = 200000
    @Published var previewOutputStyle: String = "default"
    @Published var previewGitBranch: String = "main"
    @Published var previewGitStatus: String = "clean"
    @Published var previewGitDirty: Bool = false
    @Published var previewGitAhead: Int = 0
    @Published var previewGitBehind: Int = 0
    @Published var previewTime: String = "14:32"
    @Published var previewDate: String = "2026-02-11"
    @Published var previewUser: String = "nova"
    @Published var previewHostname: String = "macbook"
    @Published var previewVimMode: String = "NORMAL"
    @Published var previewMessageCount: Int = 5
    @Published var previewTaskCount: Int = 2

    var enabledComponents: [StatusLineComponent] {
        components.filter { $0.enabled }
    }

    func getContextColor() -> Color {
        for threshold in colorThresholds {
            if previewContextUsage >= threshold.min && previewContextUsage <= threshold.max {
                return threshold.color
            }
        }
        return .primary
    }

    func applyTheme(_ theme: StatusLineTheme) {
        separator = theme.separator
        for i in components.indices {
            components[i].enabled = theme.components.contains(components[i].name)
        }
    }

    func generateCommand() -> String {
        var parts: [String] = []
        let enabledComps = components.filter { $0.enabled }

        // Read input
        parts.append("input=$(cat)")

        // Extract each enabled component
        for component in enabledComps {
            let varName = component.name
            switch component.name {
            case "time":
                parts.append("\(varName)=$(date '+%H:%M')")
            case "date":
                parts.append("\(varName)=$(date '+%Y-%m-%d')")
            case "user":
                parts.append("\(varName)=$(whoami)")
            case "hostname":
                parts.append("\(varName)=$(hostname -s)")
            case "gitBranch":
                parts.append("\(varName)=$(git branch --show-current 2>/dev/null || echo '')")
            case "gitDirty":
                parts.append("\(varName)=$(git diff --quiet 2>/dev/null && echo '' || echo '*')")
            case "gitStatus":
                parts.append("\(varName)=$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')")
            default:
                parts.append("\(varName)=$(echo \"$input\" | jq -r '\(component.jsonPath) // \"\(component.fallback)\"')")
            }
        }

        // Directory display logic
        if enabledComps.contains(where: { $0.name == "directory" }) {
            parts.append("dir_display=$(basename \"$directory\")")
            parts.append("if [ \"$dir_display\" = \"$(whoami)\" ] || [ \"$dir_display\" = \"~\" ]; then dir_display=\"~\"; fi")
        }

        // Context color logic
        if enabledComps.contains(where: { $0.name == "context" }) && showColors {
            parts.append("if [ -n \"$context\" ]; then")
            parts.append("  used_int=$(printf \"%.0f\" \"$context\")")

            for (index, threshold) in colorThresholds.enumerated() {
                let colorCode = colorToAnsi(threshold.colorName)
                if index == 0 {
                    parts.append("  if [ \"$used_int\" -lt \(threshold.max + 1) ]; then ctx_color=\"\(colorCode)\"")
                } else if index == colorThresholds.count - 1 {
                    parts.append("  else ctx_color=\"\(colorCode)\"; fi")
                } else {
                    parts.append("  elif [ \"$used_int\" -lt \(threshold.max + 1) ]; then ctx_color=\"\(colorCode)\"")
                }
            }

            parts.append("  ctx_display=$(printf \"${ctx_color}${used_int}%%\\033[0m used\")")
            parts.append("else ctx_display=\"0% used\"; fi")
        }

        // Build output
        var outputParts: [String] = []
        for component in enabledComps {
            switch component.name {
            case "directory":
                outputParts.append("$dir_display")
            case "context":
                outputParts.append("$ctx_display")
            case "contextTokens":
                outputParts.append("${contextTokens}tk")
            case "gitDirty":
                outputParts.append("$gitBranch$gitDirty")
            default:
                outputParts.append("$\(component.name)")
            }
        }

        // Remove gitBranch from output if gitDirty is enabled (combined)
        if enabledComps.contains(where: { $0.name == "gitDirty" }) {
            outputParts = outputParts.filter { $0 != "$gitBranch" }
        }

        let sepDisplay = dimSeparators ? "\\033[90m\(separator)\\033[0m" : separator
        let formatString = outputParts.joined(separator: " \(sepDisplay) ")
        parts.append("printf \"\(formatString)\"")

        return parts.joined(separator: "; ")
    }

    private func colorToAnsi(_ colorName: String) -> String {
        switch colorName {
        case "green": return "\\\\033[32m"
        case "yellow": return "\\\\033[33m"
        case "red": return "\\\\033[31m"
        case "blue": return "\\\\033[34m"
        case "cyan": return "\\\\033[36m"
        case "magenta", "purple": return "\\\\033[35m"
        case "white": return "\\\\033[37m"
        case "orange": return "\\\\033[38;5;208m"
        default: return "\\\\033[0m"
        }
    }
}

// MARK: - Settings File Manager

class SettingsManager {
    static let shared = SettingsManager()

    private var settingsPath: URL {
        FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent(".claude")
            .appendingPathComponent("settings.json")
    }

    func loadSettings() throws -> ClaudeSettings {
        let data = try Data(contentsOf: settingsPath)
        let decoder = JSONDecoder()
        return try decoder.decode(ClaudeSettings.self, from: data)
    }

    func saveSettings(_ settings: ClaudeSettings) throws {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        let data = try encoder.encode(settings)
        try data.write(to: settingsPath)
    }

    func updateStatusLine(command: String) throws {
        var settings = try loadSettings()
        settings.statusLine = StatusLineConfig(type: "command", command: command)
        try saveSettings(settings)
    }

    func loadCurrentCommand() throws -> String? {
        let settings = try loadSettings()
        return settings.statusLine?.command
    }
}
