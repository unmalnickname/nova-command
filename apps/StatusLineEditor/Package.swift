// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "StatusLineEditor",
    platforms: [
        .macOS(.v14)
    ],
    products: [
        .executable(name: "StatusLineEditor", targets: ["StatusLineEditor"])
    ],
    targets: [
        .executableTarget(
            name: "StatusLineEditor",
            path: "StatusLineEditor"
        )
    ]
)
