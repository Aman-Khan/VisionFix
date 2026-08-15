import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import type { ProjectMetadata } from './project-scanner'

const exec = promisify(execFile)
export async function verify(projectPath: string, project: ProjectMetadata): Promise<{ testsPassed: boolean; buildPassed: boolean; summary: string }> {
  const manager = project.packageManager === 'Unknown' ? 'npm' : project.packageManager
  const run = async (args: string[]): Promise<{ ok: boolean; output: string }> => { try { const result = await exec(manager, args, { cwd: projectPath, timeout: 120_000 }); return { ok: true, output: result.stdout } } catch (error) { const failure = error as { stdout?: string; stderr?: string }; return { ok: false, output: `${failure.stdout ?? ''}\n${failure.stderr ?? ''}`.trim() } } }
  const tests = project.testCommand ? await run(['test']) : { ok: true, output: '' }
  const build = project.buildCommand ? await run(['run', 'build']) : { ok: true, output: '' }
  return { testsPassed: tests.ok, buildPassed: build.ok, summary: tests.ok && build.ok ? 'Verification passed: tests and build completed successfully.' : `Verification failed.\n\nTests: ${tests.ok ? 'passed' : tests.output}\n\nBuild: ${build.ok ? 'passed' : build.output}` }
}
