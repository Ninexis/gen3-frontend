import type { Item, CreateItemRequest, UpdateItemRequest, GetItemsResponse, HealthResponse } from './types'

const API_BASE = '/api'

import type { ClickResponse } from './types'

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE}${endpoint}`
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (response.status === 204) {
      return {} as T
    }

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`)
    }

    return data
  }

  async checkHealth(): Promise<HealthResponse> {
    return this.request<HealthResponse>('/health')
  }

  async getItems(): Promise<GetItemsResponse> {
    return this.request<GetItemsResponse>('/items')
  }

  async getClick(): Promise<ClickResponse> {
    return this.request<ClickResponse>('/click')
  }

  async incrementClick(): Promise<ClickResponse> {
    return this.request<ClickResponse>('/click/increment', {
      method: 'POST',
    })
  }

  async resetClick(): Promise<ClickResponse> {
    return this.request<ClickResponse>('/click/reset', {
      method: 'POST',
    })
  }

  async getItem(id: string): Promise<Item> {
    return this.request<Item>(`/items/${id}`)
  }

  async createItem(data: CreateItemRequest): Promise<Item> {
    return this.request<Item>('/items', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateItem(id: string, data: UpdateItemRequest): Promise<Item> {
    return this.request<Item>(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteItem(id: string): Promise<void> {
    return this.request<void>(`/items/${id}`, {
      method: 'DELETE',
    })
  }
}

export const api = new ApiClient()
