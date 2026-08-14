import { access, stat } from 'node:fs/promises'
import { constants } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { scanProject, type ProjectMetadata } from './project-scanner'

const execFileAsync = promisify(execFile)

export type RepositoryInfo = {
  path: string
  isGitRepository: boolean
  branch: string | null
  status: string[]
  project: ProjectMetadata
}

async function git(repositoryPath: string, args: string[]): Promise<string> {
  const { stdout } = await execFileAsync('git', args, {
    cwd: repositoryPath,
    timeout: 5_000,
    windowsHide: true
  })
  return stdout.trim()
}

export async function inspectRepository(repositoryPath: string): Promise<RepositoryInfo> {
  const details = await stat(repositoryPath)
  if (!details.isDirectory()) throw new Error('The selected path is not a directory.')
  await access(repositoryPath, constants.R_OK)

  const project = await scanProject(repositoryPath)
  try {
    const insideWorkTree = await git(repositoryPath, ['rev-parse', '--is-inside-work-tree'])
    if (insideWorkTree !== 'true') throw new Error('Not a Git worktree')
    const [branch, porcelain] = await Promise.all([
      git(repositoryPath, ['branch', '--show-current']),
      git(repositoryPath, ['status', '--short'])
    ])
    return { path: repositoryPath, isGitRepository: true, branch: branch || null, status: porcelain ? porcelain.split('\n') : [], project }
  } catch {
    return { path: repositoryPath, isGitRepository: false, branch: null, status: [], project }
  }
}
