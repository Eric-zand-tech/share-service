tasks.register<Exec>("npmBuild") {
    group = "build"
    description = "Build Next.js frontend-storefront production bundle"
    workingDir = projectDir
    commandLine("npm", "run", "build")
}

tasks.register<Exec>("npmDev") {
    group = "application"
    description = "Run Next.js frontend-storefront dev server"
    workingDir = projectDir
    commandLine("npm", "run", "dev")
}
