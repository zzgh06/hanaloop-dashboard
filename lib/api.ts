import { Activity, Company, EmissionFactor, Post } from '@/types';

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export async function fetchActivities(): Promise<Activity[]> {
  return apiFetch<Activity[]>('/api/activities');
}

export async function createActivity(
  data: Omit<Activity, 'id' | 'createdAt' | 'activityType'>
): Promise<Activity> {
  return apiFetch<Activity>('/api/activities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function updateActivity(
  id: string,
  data: Partial<Omit<Activity, 'id' | 'createdAt'>>
): Promise<Activity> {
  return apiFetch<Activity>(`/api/activities/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function deleteActivity(id: string): Promise<void> {
  const res = await fetch(`/api/activities/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(await res.text());
}

export async function fetchEmissionFactors(): Promise<EmissionFactor[]> {
  return apiFetch<EmissionFactor[]>('/api/emission-factors');
}

export async function fetchCompanies(): Promise<Company[]> {
  return apiFetch<Company[]>('/api/companies');
}

export async function fetchPosts(companyId?: string): Promise<Post[]> {
  const url = companyId ? `/api/posts?companyId=${companyId}` : '/api/posts';
  return apiFetch<Post[]>(url);
}

export async function createPost(data: Omit<Post, 'id'>): Promise<Post> {
  return apiFetch<Post>('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function updatePost(id: string, data: Partial<Omit<Post, 'id'>>): Promise<Post> {
  return apiFetch<Post>(`/api/posts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
