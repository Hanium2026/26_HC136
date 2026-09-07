import type { AskResponse, Policy, SearchResponse } from './types'

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`API ${res.status}`)
  return res.json() as Promise<T>
}

const post = (url: string, body: unknown) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

export const getPolicies = () => fetch('/api/policies').then(json<Policy[]>)

export type UploadResult = Policy & { clauses: number; pages: number }

export const uploadPolicy = (file: File) => {
  const fd = new FormData()
  fd.append('file', file)
  return fetch('/api/policies/upload', { method: 'POST', body: fd }).then(json<UploadResult>)
}

export const ask = (policyId: string, question: string, context?: string) =>
  post('/api/ask', { policy_id: policyId, question, context }).then(json<AskResponse>)

export const search = (policyId: string, keyword: string) =>
  post('/api/search', { policy_id: policyId, keyword }).then(json<SearchResponse>)

export const policyFileUrl = (policyId: string) => `/api/policies/${policyId}/file`
