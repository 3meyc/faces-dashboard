// When the dashboard last refreshed, as epoch milliseconds; 0 before the first.
export type RefreshedAt = number

declare module 'claude-code' {
  interface PluginState {
    'faces-dashboard': {
      refreshedAt: RefreshedAt
    }
  }
}
