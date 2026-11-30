export type Dependency<T> = {
  "dep": T,
  "start": () => void | Promise<void>
  "stop": () => void | Promise<void>
}

