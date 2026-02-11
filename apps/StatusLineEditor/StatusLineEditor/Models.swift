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
}

struct ColorThreshold: Identifiable {
    let id = UUID()
    var min: Int
    var max: Int
    var color: Color
    var label: String
}

// MARK: - App State

class StatusLineState: ObservableObject {
    @Published var components: [StatusLineComponent] = [
        StatusLineComponent(name: "directory", enabled: true, jsonPath: ".workspace.current_dir", displayName: "Current Directory", fallback: "~"),
        StatusLineComponent(name: "model", enabled: true, jsonPath: ".model.display_name", displayName: "Model Name", fallback: "Claude"),
        StatusLineComponent(name: "context", enabled: true, jsonPath: ".context_window.used_percentage", displayName: "Context Usage", fallback: "0"),
        StatusLineComponent(name: "outputStyle", enabled: true, jsonPath: ".output_style.name", displayName: "Output Style", fallback: "default")
    ]

    @Published var colorThresholds: [ColorThreshold] = [
        ColorThreshold(min: 0, max: 49, color: .green, label: "Low"),
        ColorThreshold(min: 50, max: 79, color: .yellow, label: "Medium"),
        ColorThreshold(min: 80, max: 100, color: .red, label: "High")
    ]

    @Published var separator: String = "│"
    @Published var showColors: Bool = true

    // Preview values
    @Published var previewDirectory: String = "nova-command"
    @Published var previewModel: String = "Claude 3.5 Sonnet"
    @Published var previewContextUsage: Int = 25
    @Published var previewOutputStyle: String = "default"

    func getContextColor() -> Color {
        for threshold in colorThresholds {
            if previewContextUsage >= threshold.min && previewContextUsage <= threshold.max {
                return threshold.color
            }
        }
        return .primary
    }

    func generateCommand() -> String {
        var parts: [String] = []

        // Read input
        parts.append("input=$(cat)")

        // Extract each enabled component
        for component in components where component.enabled {
            let varName = component.name
            parts.append("\(varName)=$(echo \"$input\" | jq -r '\(component.jsonPath) // \"\(component.fallback)\"')")
        }

        // Directory display logic
        if components.first(where: { $0.name == "directory" })?.enabled == true {
            parts.append("dir_display=$(basename \"$directory\")")
            parts.append("if [ \"$dir_display\" = \"$(whoami)\" ] || [ \"$dir_display\" = \"~\" ]; then dir_display=\"~\"; fi")
        }

        // Context color logic
        if components.first(where: { $0.name == "context" })?.enabled == true && showColors {
            parts.append("if [ -n \"$context\" ]; then")
            parts.append("  used_int=$(printf \"%.0f\" \"$context\")")

            for (index, threshold) in colorThresholds.enumerated() {
                let colorCode = colorToAnsi(threshold.color)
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
        for component in components where component.enabled {
            switch component.name {
            case "directory":
                outputParts.append("$dir_display")
            case "context":
                outputParts.append("$ctx_display")
            default:
                outputParts.append("$\(component.name)")
            }
        }

        let separatorEscaped = "\\033[90m\(separator)\\033[0m"
        let formatString = outputParts.joined(separator: " \(separatorEscaped) ")
        parts.append("printf \"\(formatString)\"")

        return parts.joined(separator: "; ")
    }

    private func colorToAnsi(_ color: Color) -> String {
        switch color {
        case .green: return "\\\\033[32m"
        case .yellow: return "\\\\033[33m"
        case .red: return "\\\\033[31m"
        case .blue: return "\\\\033[34m"
        case .cyan: return "\\\\033[36m"
        case .purple: return "\\\\033[35m"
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
