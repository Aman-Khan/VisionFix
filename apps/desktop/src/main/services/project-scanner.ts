import { access, readFile } from 'node:fs/promises'
import { constants } from 'node:fs'
import { join } from 'node:path'

export type ProjectMetadata = {
  language: 'TypeScript' | 'JavaScript' | 'Unknown'
  framework: 'React' | 'Unknown'
  packageManager: 'npm' | 'pnpm' | 'yarn' | 'Unknown'
  testCommand: string | null
  buildCommand: string | null
  devCommand: string | null
  entryPoints: string[]
  testDirectories: string[]
  importantFiles: string[]
  summary: string
}

type PackageManifest = { dependencies?: Record<string, string>; devDependencies?: Record<string, string>; scripts?: Record<string, string> }

async function exists(path: string): Promise<boolean> {
  try {
    await access(path, constants.R_OK)
    return true
  } catch {
    return false
  }
}

async function readPackageManifest(projectPath: string): Promise<PackageManifest | null> {
  try {
    return JSON.parse(await readFile(join(projectPath, 'package.json'), 'utf8')) as PackageManifest
  } catch {
    return null
  }
}

export async function scanProject(projectPath: string): Promise<ProjectMetadata> {
  const manifest = await readPackageManifest(projectPath)
  const dependencies = { ...manifest?.dependencies, ...manifest?.devDependencies }
  const [hasTsConfig, hasPnpm, hasYarn] = await Promise.all([
    exists(join(projectPath, 'tsconfig.json')),
    exists(join(projectPath, 'pnpm-lock.yaml')),
    exists(join(projectPath, 'yarn.lock'))
  ])
  const language = hasTsConfig || Boolean(dependencies.typescript) ? 'TypeScript' : manifest ? 'JavaScript' : 'Unknown'
  const framework = dependencies.react || dependencies['react-dom'] ? 'React' : 'Unknown'
  const packageManager = hasPnpm ? 'pnpm' : hasYarn ? 'yarn' : manifest ? 'npm' : 'Unknown'
  const candidates = ['src/main.tsx', 'src/main.ts', 'src/index.tsx', 'src/index.ts', 'src/App.tsx', 'src/App.jsx']
  const entries = await Promise.all(candidates.map(async (file) => (await exists(join(projectPath, file)) ? file : null)))
  const testCandidates = ['tests', 'test', '__tests__', 'src/__tests__']
  const testDirectories = (await Promise.all(testCandidates.map(async (directory) => (await exists(join(projectPath, directory)) ? directory : null)))).filter((value): value is string => value !== null)
  const fileCandidates = ['package.json', 'tsconfig.json', 'vite.config.ts', 'vite.config.tsx', 'src']
  const importantFiles = (await Promise.all(fileCandidates.map(async (file) => (await exists(join(projectPath, file)) ? file : null)))).filter((value): value is string => value !== null)
  const scripts = manifest?.scripts ?? {}
  const command = (name: string): string | null => scripts[name] ? `${packageManager === 'Unknown' ? 'npm' : packageManager} run ${name}` : null
  const summary = `${language} ${framework === 'React' ? 'React' : 'project'} using ${packageManager}`

  return {
    language,
    framework,
    packageManager,
    testCommand: scripts.test ? `${packageManager === 'Unknown' ? 'npm' : packageManager} test` : null,
    buildCommand: command('build'),
    devCommand: command('dev'),
    entryPoints: entries.filter((value): value is string => value !== null),
    testDirectories,
    importantFiles,
    summary
  }
}
